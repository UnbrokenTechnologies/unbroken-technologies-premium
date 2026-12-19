-- ============================================================================
-- Migration 0007: Transactional Financial Functions & Reporting Views
-- ============================================================================

-- 1. Helper: Current Indian Financial Year Code (April 1 -> March 31) in Asia/Kolkata
CREATE OR REPLACE FUNCTION public.get_indian_fy_code(p_date DATE DEFAULT (NOW() AT TIME ZONE 'Asia/Kolkata')::DATE)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v_year INTEGER := EXTRACT(YEAR FROM p_date)::INTEGER;
  v_month INTEGER := EXTRACT(MONTH FROM p_date)::INTEGER;
  v_start_yr INTEGER;
  v_end_yr INTEGER;
BEGIN
  IF v_month >= 4 THEN
    v_start_yr := v_year;
    v_end_yr := v_year + 1;
  ELSE
    v_start_yr := v_year - 1;
    v_end_yr := v_year;
  END IF;
  RETURN LPAD((v_start_yr % 100)::TEXT, 2, '0') || '-' || LPAD((v_end_yr % 100)::TEXT, 2, '0');
END;
$$;

-- 2. Atomic Sequential Document Number Generator (Row-locked)
CREATE OR REPLACE FUNCTION public.generate_document_number(
  p_doc_type TEXT,
  p_fy_code TEXT DEFAULT NULL
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_fy TEXT;
  v_prefix TEXT;
  v_next BIGINT;
  v_pad INTEGER;
  v_seq_id UUID;
  v_number TEXT;
BEGIN
  IF p_doc_type IN ('customer', 'lead', 'project', 'employee') THEN
    v_fy := 'GLOBAL';
  ELSE
    v_fy := COALESCE(NULLIF(TRIM(p_fy_code), ''), public.get_indian_fy_code());
  END IF;

  -- Lock row for atomic increment
  SELECT id, prefix, next_number, padding
  INTO v_seq_id, v_prefix, v_next, v_pad
  FROM public.document_sequences
  WHERE doc_type = p_doc_type
    AND financial_year_code = v_fy
  FOR UPDATE;

  IF NOT FOUND THEN
    -- Initialize sequence safely from site_settings defaults
    SELECT CASE p_doc_type
      WHEN 'quotation' THEN quotation_prefix
      WHEN 'invoice' THEN invoice_prefix
      WHEN 'proforma' THEN proforma_prefix
      WHEN 'receipt' THEN receipt_prefix
      WHEN 'credit_note' THEN credit_note_prefix
      WHEN 'expense' THEN expense_prefix
      WHEN 'customer' THEN 'UT/CUST'
      WHEN 'lead' THEN 'UT/LEAD'
      WHEN 'project' THEN 'UT/PRJ'
      WHEN 'employee' THEN 'UT/EMP'
      ELSE 'UT/DOC'
    END
    INTO v_prefix
    FROM public.site_settings
    LIMIT 1;

    v_prefix := COALESCE(v_prefix, 'UT/DOC');
    v_next := 1;
    v_pad := 4;

    INSERT INTO public.document_sequences (doc_type, financial_year_code, prefix, next_number, padding)
    VALUES (p_doc_type, v_fy, v_prefix, 2, v_pad)
    ON CONFLICT (doc_type, financial_year_code)
    DO UPDATE SET next_number = document_sequences.next_number + 1, updated_at = NOW()
    RETURNING prefix, next_number - 1, padding INTO v_prefix, v_next, v_pad;
  ELSE
    UPDATE public.document_sequences
    SET next_number = next_number + 1, updated_at = NOW()
    WHERE id = v_seq_id;
  END IF;

  IF v_fy = 'GLOBAL' THEN
    v_number := v_prefix || '/' || LPAD(v_next::TEXT, v_pad, '0');
  ELSE
    v_number := v_prefix || '/' || v_fy || '/' || LPAD(v_next::TEXT, v_pad, '0');
  END IF;

  RETURN v_number;
END;
$$;

-- 3. Issue Invoice (validates tax config, freezes snapshots, assigns atomic number, posts ledger)
CREATE OR REPLACE FUNCTION public.issue_invoice(
  p_invoice_id UUID,
  p_actor_id UUID
)
RETURNS public.invoices
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv public.invoices%ROWTYPE;
  v_comp public.company_settings%ROWTYPE;
  v_cust public.customers%ROWTYPE;
  v_bank public.bank_accounts%ROWTYPE;
  v_doc_type TEXT;
  v_number TEXT;
  v_item_count INTEGER;
BEGIN
  IF NOT public.has_permission(p_actor_id, 'invoices.issue') THEN
    RAISE EXCEPTION 'Unauthorized: missing invoices.issue permission';
  END IF;

  SELECT * INTO v_inv FROM public.invoices WHERE id = p_invoice_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invoice not found: %', p_invoice_id;
  END IF;
  IF v_inv.status <> 'draft' THEN
    RAISE EXCEPTION 'Only draft invoices can be issued (current status: %)', v_inv.status;
  END IF;

  SELECT COUNT(*) INTO v_item_count FROM public.invoice_items WHERE invoice_id = p_invoice_id;
  IF v_item_count = 0 THEN
    RAISE EXCEPTION 'Cannot issue an invoice with zero line items';
  END IF;

  SELECT * INTO v_comp FROM public.company_settings LIMIT 1;
  SELECT * INTO v_cust FROM public.customers WHERE id = v_inv.customer_id;

  IF v_inv.document_type = 'tax_invoice' AND v_inv.tax_enabled THEN
    IF NOT COALESCE(v_comp.gst_registered, FALSE) OR NULLIF(TRIM(COALESCE(v_comp.gstin, '')), '') IS NULL THEN
      RAISE EXCEPTION 'Company GSTIN and GST registration must be configured before issuing a GST Tax Invoice';
    END IF;
  END IF;

  IF v_inv.bank_account_id IS NOT NULL THEN
    SELECT * INTO v_bank FROM public.bank_accounts WHERE id = v_inv.bank_account_id;
  ELSE
    SELECT * INTO v_bank FROM public.bank_accounts WHERE is_default = TRUE AND is_active = TRUE LIMIT 1;
  END IF;

  v_doc_type := CASE WHEN v_inv.document_type = 'proforma_invoice' THEN 'proforma' ELSE 'invoice' END;
  v_number := COALESCE(v_inv.invoice_number, public.generate_document_number(v_doc_type, v_inv.financial_year_code));

  UPDATE public.invoices
  SET
    invoice_number = v_number,
    status = 'issued',
    issued_at = NOW(),
    issued_by = p_actor_id,
    updated_by = p_actor_id,
    bank_account_id = COALESCE(v_inv.bank_account_id, v_bank.id),
    customer_snapshot = to_jsonb(v_cust),
    company_snapshot = to_jsonb(v_comp),
    bank_snapshot = COALESCE(to_jsonb(v_bank), '{}'::jsonb)
  WHERE id = p_invoice_id
  RETURNING * INTO v_inv;

  -- Post to customer ledger ONLY for non-proforma posted invoices
  IF v_inv.document_type <> 'proforma_invoice' THEN
    INSERT INTO public.ledger_entries (
      entry_date, customer_id, reference_type, reference_id,
      document_number, description, debit_amount, credit_amount, created_by
    ) VALUES (
      v_inv.invoice_date, v_inv.customer_id, 'invoice', v_inv.id,
      v_inv.invoice_number, COALESCE(v_inv.project_name, 'Invoice Issued'),
      v_inv.grand_total, 0.00, p_actor_id
    );
  END IF;

  INSERT INTO public.audit_logs (actor_user_id, action, entity_type, entity_id, new_values)
  VALUES (p_actor_id, 'issue_invoice', 'invoice', v_inv.id, jsonb_build_object('invoice_number', v_inv.invoice_number, 'grand_total', v_inv.grand_total));

  RETURN v_inv;
END;
$$;

-- 4. Convert Quotation to Invoice (idempotent, prevents over-invoicing)
CREATE OR REPLACE FUNCTION public.convert_quotation_to_invoice(
  p_quotation_id UUID,
  p_actor_id UUID,
  p_mode TEXT DEFAULT 'full',
  p_milestone_id UUID DEFAULT NULL,
  p_percentage NUMERIC DEFAULT NULL,
  p_idempotency_key TEXT DEFAULT NULL
)
RETURNS public.invoices
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing public.invoices%ROWTYPE;
  v_qtn public.quotations%ROWTYPE;
  v_ms public.quotation_milestones%ROWTYPE;
  v_inv public.invoices%ROWTYPE;
  v_already_invoiced NUMERIC(14,2);
  v_target_amount NUMERIC(14,2);
  v_ratio NUMERIC(18,8);
  v_doc_type TEXT;
  v_draft_ref TEXT;
BEGIN
  IF NOT public.has_permission(p_actor_id, 'invoices.create') THEN
    RAISE EXCEPTION 'Unauthorized: missing invoices.create permission';
  END IF;

  IF p_idempotency_key IS NOT NULL THEN
    SELECT i.* INTO v_existing
    FROM public.invoices i
    WHERE i.idempotency_key = p_idempotency_key;
    IF FOUND THEN
      RETURN v_existing;
    END IF;
  END IF;

  SELECT * INTO v_qtn FROM public.quotations WHERE id = p_quotation_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quotation not found: %', p_quotation_id;
  END IF;

  IF v_qtn.status NOT IN ('accepted', 'converted') THEN
    RAISE EXCEPTION 'Quotation must be accepted before converting to invoice (current status: %)', v_qtn.status;
  END IF;

  SELECT COALESCE(SUM(l.allocated_amount), 0.00)
  INTO v_already_invoiced
  FROM public.invoice_quotation_links l
  JOIN public.invoices i ON i.id = l.invoice_id
  WHERE l.quotation_id = p_quotation_id
    AND i.status <> 'cancelled'
    AND i.document_type <> 'proforma_invoice';

  IF p_mode = 'full' THEN
    IF v_already_invoiced > 0 THEN
      RAISE EXCEPTION 'Quotation already has linked invoices (₹%). Use remaining or milestone mode.', v_already_invoiced;
    END IF;
    v_target_amount := v_qtn.grand_total;
    v_ratio := 1.0;
  ELSIF p_mode = 'remaining' THEN
    v_target_amount := ROUND(v_qtn.grand_total - v_already_invoiced, 2);
    IF v_target_amount <= 0 THEN
      RAISE EXCEPTION 'No remaining value left to invoice on quotation %', v_qtn.quotation_number;
    END IF;
    v_ratio := v_target_amount / NULLIF(v_qtn.grand_total, 0);
  ELSIF p_mode = 'milestone' THEN
    SELECT * INTO v_ms FROM public.quotation_milestones WHERE id = p_milestone_id AND quotation_id = p_quotation_id FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Quotation milestone not found';
    END IF;
    IF v_ms.invoiced_amount >= v_ms.amount THEN
      RAISE EXCEPTION 'Milestone "%" is already fully invoiced', v_ms.title;
    END IF;
    v_target_amount := ROUND(v_ms.amount - v_ms.invoiced_amount, 2);
    v_ratio := v_target_amount / NULLIF(v_qtn.grand_total, 0);
  ELSIF p_mode = 'partial' THEN
    IF p_percentage IS NULL OR p_percentage <= 0 OR p_percentage > 100 THEN
      RAISE EXCEPTION 'Partial conversion requires percentage between 0 and 100';
    END IF;
    v_target_amount := ROUND((v_qtn.grand_total * p_percentage) / 100.0, 2);
    v_ratio := p_percentage / 100.0;
  ELSE
    RAISE EXCEPTION 'Unsupported conversion mode: %', p_mode;
  END IF;

  IF (v_already_invoiced + v_target_amount) > (v_qtn.grand_total + 0.05) THEN
    RAISE EXCEPTION 'Conversion amount (₹%) exceeds remaining authorized quotation balance (₹%)',
      v_target_amount, (v_qtn.grand_total - v_already_invoiced);
  END IF;

  v_doc_type := CASE WHEN v_qtn.tax_enabled THEN 'tax_invoice' ELSE 'non_gst_invoice' END;
  v_draft_ref := 'DRAFT-' || replace(gen_random_uuid()::TEXT, '-', '');

  INSERT INTO public.invoices (
    draft_reference, document_type, customer_id, quotation_id, financial_year_code,
    project_name, invoice_date, due_date, currency, tax_enabled, tax_mode,
    place_of_supply_state, place_of_supply_code,
    overall_discount_type, overall_discount_value, additional_charges, rounding_enabled,
    subtotal, item_discount_total, overall_discount_amount, taxable_amount,
    cgst_amount, sgst_amount, igst_amount, tax_amount, round_off, grand_total,
    status, payment_terms, terms_and_conditions, notes,
    customer_snapshot, company_snapshot, template_code, idempotency_key,
    created_by, updated_by
  ) VALUES (
    v_draft_ref, v_doc_type, v_qtn.customer_id, v_qtn.id, v_qtn.financial_year_code,
    CASE WHEN p_mode = 'milestone' THEN v_qtn.project_name || ' — ' || v_ms.title ELSE v_qtn.project_name END,
    CURRENT_DATE, CURRENT_DATE + INTERVAL '15 days', v_qtn.currency, v_qtn.tax_enabled, v_qtn.tax_mode,
    v_qtn.place_of_supply_state, v_qtn.place_of_supply_code,
    'fixed', ROUND(v_qtn.overall_discount_amount * v_ratio, 2), ROUND(v_qtn.additional_charges * v_ratio, 2), v_qtn.rounding_enabled,
    ROUND(v_qtn.subtotal * v_ratio, 2), ROUND(v_qtn.item_discount_total * v_ratio, 2), ROUND(v_qtn.overall_discount_amount * v_ratio, 2), ROUND(v_qtn.taxable_amount * v_ratio, 2),
    ROUND(v_qtn.cgst_amount * v_ratio, 2), ROUND(v_qtn.sgst_amount * v_ratio, 2), ROUND(v_qtn.igst_amount * v_ratio, 2), ROUND(v_qtn.tax_amount * v_ratio, 2), 0.00, v_target_amount,
    'draft',
    CASE WHEN p_mode = 'milestone' THEN v_ms.title || ' (' || v_ms.percentage || '%)' ELSE 'As per Quotation ' || v_qtn.quotation_number END,
    v_qtn.terms_and_conditions, v_qtn.additional_notes,
    v_qtn.customer_snapshot, v_qtn.company_snapshot, v_qtn.template_code, p_idempotency_key,
    p_actor_id, p_actor_id
  )
  RETURNING * INTO v_inv;

  IF p_mode = 'full' THEN
    INSERT INTO public.invoice_items (
      invoice_id, item_id, sort_order, name, description, hsn_sac_code,
      quantity, unit, unit_price, discount_type, discount_value, discount_amount,
      tax_rate, taxable_value, cgst_amount, sgst_amount, igst_amount, tax_amount, line_total
    )
    SELECT
      v_inv.id, item_id, sort_order, name, description, hsn_sac_code,
      quantity, unit, unit_price, discount_type, discount_value, discount_amount,
      tax_rate, taxable_value, cgst_amount, sgst_amount, igst_amount, tax_amount, line_total
    FROM public.quotation_items
    WHERE quotation_id = p_quotation_id
    ORDER BY sort_order;
  ELSE
    INSERT INTO public.invoice_items (
      invoice_id, sort_order, name, description, quantity, unit, unit_price,
      discount_type, discount_value, discount_amount, tax_rate, taxable_value,
      cgst_amount, sgst_amount, igst_amount, tax_amount, line_total
    ) VALUES (
      v_inv.id, 1,
      CASE WHEN p_mode = 'milestone' THEN v_qtn.project_name || ' (' || v_ms.title || ')' ELSE v_qtn.project_name || ' (Partial Billing)' END,
      'Converted from Quotation ' || v_qtn.quotation_number,
      1, 'Project', ROUND(v_inv.taxable_amount, 2),
      'fixed', 0.00, 0.00,
      CASE WHEN v_inv.tax_enabled AND v_inv.taxable_amount > 0 THEN ROUND((v_inv.tax_amount / v_inv.taxable_amount) * 100, 2) ELSE 0.00 END,
      v_inv.taxable_amount, v_inv.cgst_amount, v_inv.sgst_amount, v_inv.igst_amount, v_inv.tax_amount, v_target_amount
    );
  END IF;

  INSERT INTO public.invoice_quotation_links (
    quotation_id, invoice_id, milestone_id, conversion_mode, allocated_amount, idempotency_key, created_by
  ) VALUES (
    p_quotation_id, v_inv.id, p_milestone_id, p_mode, v_target_amount, p_idempotency_key, p_actor_id
  );

  IF p_mode = 'milestone' THEN
    UPDATE public.quotation_milestones
    SET invoiced_amount = invoiced_amount + v_target_amount
    WHERE id = p_milestone_id;
  END IF;

  UPDATE public.quotations
  SET
    invoiced_amount = v_already_invoiced + v_target_amount,
    status = CASE WHEN (v_already_invoiced + v_target_amount) >= (v_qtn.grand_total - 0.05) THEN 'converted' ELSE status END,
    updated_by = p_actor_id
  WHERE id = p_quotation_id;

  RETURN v_inv;
END;
$$;

-- 5. Record Payment & Allocate to Invoices (atomic, idempotent, receipt + ledger)
CREATE OR REPLACE FUNCTION public.record_payment(
  p_customer_id UUID,
  p_amount NUMERIC,
  p_payment_date DATE,
  p_method_code TEXT,
  p_bank_account_id UUID,
  p_allocations JSONB, -- array of {"invoice_id": uuid, "amount": numeric}
  p_actor_id UUID,
  p_transaction_ref TEXT DEFAULT NULL,
  p_notes TEXT DEFAULT NULL,
  p_payment_proof_path TEXT DEFAULT NULL,
  p_idempotency_key TEXT DEFAULT NULL
)
RETURNS public.payments
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing public.payments%ROWTYPE;
  v_pay public.payments%ROWTYPE;
  v_fy TEXT;
  v_receipt_no TEXT;
  v_alloc JSONB;
  v_inv_id UUID;
  v_alloc_amt NUMERIC(14,2);
  v_total_alloc NUMERIC(14,2) := 0.00;
  v_inv public.invoices%ROWTYPE;
  v_template TEXT;
BEGIN
  IF NOT public.has_permission(p_actor_id, 'payments.record') THEN
    RAISE EXCEPTION 'Unauthorized: missing payments.record permission';
  END IF;

  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'Payment amount must be greater than zero';
  END IF;

  IF p_idempotency_key IS NOT NULL THEN
    SELECT * INTO v_existing FROM public.payments WHERE idempotency_key = p_idempotency_key;
    IF FOUND THEN
      RETURN v_existing;
    END IF;
  END IF;

  v_fy := public.get_indian_fy_code(p_payment_date);
  v_receipt_no := public.generate_document_number('receipt', v_fy);

  SELECT default_pdf_template INTO v_template FROM public.site_settings LIMIT 1;

  INSERT INTO public.payments (
    receipt_number, customer_id, financial_year_code, payment_date, amount,
    allocated_amount, payment_method_code, transaction_reference, bank_account_id,
    payment_proof_path, notes, status, is_advance, idempotency_key, recorded_by
  ) VALUES (
    v_receipt_no, p_customer_id, v_fy, p_payment_date, ROUND(p_amount, 2),
    0.00, p_method_code, p_transaction_ref, p_bank_account_id,
    p_payment_proof_path, p_notes, 'posted', (p_allocations IS NULL OR jsonb_array_length(p_allocations) = 0),
    p_idempotency_key, p_actor_id
  )
  RETURNING * INTO v_pay;

  IF p_allocations IS NOT NULL AND jsonb_array_length(p_allocations) > 0 THEN
    FOR v_alloc IN SELECT * FROM jsonb_array_elements(p_allocations) LOOP
      v_inv_id := (v_alloc ->> 'invoice_id')::UUID;
      v_alloc_amt := ROUND((v_alloc ->> 'amount')::NUMERIC, 2);

      IF v_alloc_amt <= 0 THEN
        CONTINUE;
      END IF;

      SELECT * INTO v_inv FROM public.invoices WHERE id = v_inv_id FOR UPDATE;
      IF NOT FOUND THEN
        RAISE EXCEPTION 'Invoice not found for allocation: %', v_inv_id;
      END IF;
      IF v_inv.customer_id <> p_customer_id THEN
        RAISE EXCEPTION 'Invoice % does not belong to customer %', v_inv.invoice_number, p_customer_id;
      END IF;
      IF v_inv.status IN ('draft', 'cancelled') OR v_inv.document_type = 'proforma_invoice' THEN
        RAISE EXCEPTION 'Cannot allocate payment to draft, cancelled, or proforma invoice %', COALESCE(v_inv.invoice_number, v_inv.draft_reference);
      END IF;
      IF v_alloc_amt > (v_inv.balance_due + 0.01) THEN
        RAISE EXCEPTION 'Allocation (₹%) exceeds invoice % balance due (₹%)', v_alloc_amt, v_inv.invoice_number, v_inv.balance_due;
      END IF;

      v_total_alloc := v_total_alloc + v_alloc_amt;
      IF v_total_alloc > (p_amount + 0.01) THEN
        RAISE EXCEPTION 'Total allocation (₹%) exceeds payment amount (₹%)', v_total_alloc, p_amount;
      END IF;

      INSERT INTO public.payment_allocations (payment_id, invoice_id, allocated_amount, created_by)
      VALUES (v_pay.id, v_inv_id, v_alloc_amt, p_actor_id);

      UPDATE public.invoices
      SET
        amount_paid = amount_paid + v_alloc_amt,
        status = CASE
          WHEN (grand_total - (amount_paid + v_alloc_amt) - advance_applied - credited_amount) <= 0.009 THEN 'paid'
          ELSE 'partially_paid'
        END,
        updated_by = p_actor_id
      WHERE id = v_inv_id;
    END LOOP;
  END IF;

  UPDATE public.payments
  SET
    allocated_amount = v_total_alloc,
    is_advance = (v_total_alloc < amount)
  WHERE id = v_pay.id
  RETURNING * INTO v_pay;

  -- Create customer advance for any unallocated surplus
  IF (v_pay.amount - v_total_alloc) > 0.01 THEN
    INSERT INTO public.customer_advances (
      customer_id, payment_id, original_amount, remaining_amount, status
    ) VALUES (
      p_customer_id, v_pay.id, ROUND(v_pay.amount - v_total_alloc, 2), ROUND(v_pay.amount - v_total_alloc, 2), 'available'
    );
  END IF;

  INSERT INTO public.payment_receipts (
    receipt_number, payment_id, customer_id, receipt_date, amount, template_code, issued_by
  ) VALUES (
    v_pay.receipt_number, v_pay.id, p_customer_id, p_payment_date, v_pay.amount, COALESCE(v_template, 'premium_corporate'), p_actor_id
  );

  INSERT INTO public.ledger_entries (
    entry_date, customer_id, reference_type, reference_id,
    document_number, description, debit_amount, credit_amount, created_by
  ) VALUES (
    p_payment_date, p_customer_id, 'payment', v_pay.id,
    v_pay.receipt_number, 'Payment Received (' || p_method_code || ')',
    0.00, v_pay.amount, p_actor_id
  );

  INSERT INTO public.audit_logs (actor_user_id, action, entity_type, entity_id, new_values)
  VALUES (p_actor_id, 'record_payment', 'payment', v_pay.id, jsonb_build_object('receipt_number', v_pay.receipt_number, 'amount', v_pay.amount, 'allocated', v_total_alloc));

  RETURN v_pay;
END;
$$;

-- 6. Allocate Existing Unallocated Payment / Advance
CREATE OR REPLACE FUNCTION public.allocate_payment(
  p_payment_id UUID,
  p_invoice_id UUID,
  p_amount NUMERIC,
  p_actor_id UUID
)
RETURNS public.payment_allocations
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pay public.payments%ROWTYPE;
  v_inv public.invoices%ROWTYPE;
  v_alloc public.payment_allocations%ROWTYPE;
  v_amt NUMERIC(14,2) := ROUND(p_amount, 2);
BEGIN
  IF NOT public.has_permission(p_actor_id, 'payments.record') THEN
    RAISE EXCEPTION 'Unauthorized: missing payments.record permission';
  END IF;

  SELECT * INTO v_pay FROM public.payments WHERE id = p_payment_id FOR UPDATE;
  IF NOT FOUND OR v_pay.status <> 'posted' THEN
    RAISE EXCEPTION 'Posted payment not found';
  END IF;
  IF v_amt <= 0 OR v_amt > (v_pay.unallocated_amount + 0.01) THEN
    RAISE EXCEPTION 'Invalid allocation amount';
  END IF;

  SELECT * INTO v_inv FROM public.invoices WHERE id = p_invoice_id FOR UPDATE;
  IF NOT FOUND OR v_inv.customer_id <> v_pay.customer_id OR v_inv.status IN ('draft', 'cancelled') OR v_inv.document_type = 'proforma_invoice' THEN
    RAISE EXCEPTION 'Invalid target invoice';
  END IF;
  IF v_amt > (v_inv.balance_due + 0.01) THEN
    RAISE EXCEPTION 'Allocation exceeds invoice balance due';
  END IF;

  INSERT INTO public.payment_allocations (payment_id, invoice_id, allocated_amount, created_by)
  VALUES (p_payment_id, p_invoice_id, v_amt, p_actor_id)
  RETURNING * INTO v_alloc;

  UPDATE public.payments
  SET allocated_amount = allocated_amount + v_amt
  WHERE id = p_payment_id;

  UPDATE public.invoices
  SET
    amount_paid = amount_paid + v_amt,
    status = CASE
      WHEN (grand_total - (amount_paid + v_amt) - advance_applied - credited_amount) <= 0.009 THEN 'paid'
      ELSE 'partially_paid'
    END,
    updated_by = p_actor_id
  WHERE id = p_invoice_id;

  UPDATE public.customer_advances
  SET
    remaining_amount = GREATEST(remaining_amount - v_amt, 0.00),
    status = CASE WHEN GREATEST(remaining_amount - v_amt, 0.00) <= 0.009 THEN 'exhausted' ELSE 'partially_applied' END
  WHERE payment_id = p_payment_id;

  RETURN v_alloc;
END;
$$;

-- 7. Reverse Payment (Auditable reversal, restores invoice balances & ledger)
CREATE OR REPLACE FUNCTION public.reverse_payment(
  p_payment_id UUID,
  p_reason TEXT,
  p_actor_id UUID
)
RETURNS public.payment_reversals
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pay public.payments%ROWTYPE;
  v_alloc RECORD;
  v_rev public.payment_reversals%ROWTYPE;
  v_rev_no TEXT;
BEGIN
  IF NOT public.has_permission(p_actor_id, 'payments.reverse') THEN
    RAISE EXCEPTION 'Unauthorized: missing payments.reverse permission';
  END IF;

  SELECT * INTO v_pay FROM public.payments WHERE id = p_payment_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Payment not found';
  END IF;
  IF v_pay.status <> 'posted' THEN
    RAISE EXCEPTION 'Payment is already %', v_pay.status;
  END IF;

  FOR v_alloc IN
    SELECT * FROM public.payment_allocations WHERE payment_id = p_payment_id AND status = 'active' FOR UPDATE
  LOOP
    UPDATE public.payment_allocations SET status = 'reversed' WHERE id = v_alloc.id;
    UPDATE public.invoices
    SET
      amount_paid = GREATEST(amount_paid - v_alloc.allocated_amount, 0.00),
      status = CASE
        WHEN GREATEST(amount_paid - v_alloc.allocated_amount, 0.00) + advance_applied <= 0.009 THEN
          CASE WHEN due_date < CURRENT_DATE THEN 'overdue' ELSE 'issued' END
        ELSE 'partially_paid'
      END,
      updated_by = p_actor_id
    WHERE id = v_alloc.invoice_id;
  END LOOP;

  UPDATE public.customer_advances
  SET status = 'reversed', remaining_amount = 0.00
  WHERE payment_id = p_payment_id;

  UPDATE public.payments
  SET status = 'reversed'
  WHERE id = p_payment_id;

  v_rev_no := 'REV-' || v_pay.receipt_number;

  INSERT INTO public.payment_reversals (
    payment_id, reversal_number, reason, reversed_amount, reversed_by
  ) VALUES (
    p_payment_id, v_rev_no, p_reason, v_pay.amount, p_actor_id
  )
  RETURNING * INTO v_rev;

  INSERT INTO public.ledger_entries (
    entry_date, customer_id, reference_type, reference_id,
    document_number, description, debit_amount, credit_amount, created_by
  ) VALUES (
    CURRENT_DATE, v_pay.customer_id, 'payment_reversal', v_rev.id,
    v_rev_no, 'Payment Reversal: ' || p_reason,
    v_pay.amount, 0.00, p_actor_id
  );

  INSERT INTO public.audit_logs (actor_user_id, action, entity_type, entity_id, new_values)
  VALUES (p_actor_id, 'reverse_payment', 'payment', p_payment_id, jsonb_build_object('reason', p_reason, 'amount', v_pay.amount));

  RETURN v_rev;
END;
$$;

-- 8. Create Credit Note against an Issued Invoice
CREATE OR REPLACE FUNCTION public.create_credit_note(
  p_invoice_id UUID,
  p_reason TEXT,
  p_items JSONB,
  p_actor_id UUID
)
RETURNS public.credit_notes
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inv public.invoices%ROWTYPE;
  v_cn public.credit_notes%ROWTYPE;
  v_cn_no TEXT;
  v_item JSONB;
  v_taxable NUMERIC(14,2) := 0.00;
  v_tax NUMERIC(14,2) := 0.00;
  v_total NUMERIC(14,2) := 0.00;
  v_line_taxable NUMERIC(14,2);
  v_line_tax NUMERIC(14,2);
  v_line_total NUMERIC(14,2);
  v_qty NUMERIC(12,3);
  v_price NUMERIC(14,2);
  v_rate NUMERIC(5,2);
BEGIN
  IF NOT public.has_permission(p_actor_id, 'invoices.issue') THEN
    RAISE EXCEPTION 'Unauthorized: missing invoices.issue permission';
  END IF;

  SELECT * INTO v_inv FROM public.invoices WHERE id = p_invoice_id FOR UPDATE;
  IF NOT FOUND OR v_inv.status IN ('draft', 'cancelled') OR v_inv.document_type = 'proforma_invoice' THEN
    RAISE EXCEPTION 'Credit note can only be raised against an active posted invoice';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_qty := COALESCE((v_item ->> 'quantity')::NUMERIC, 1);
    v_price := ROUND((v_item ->> 'unit_price')::NUMERIC, 2);
    v_rate := CASE WHEN v_inv.tax_enabled THEN COALESCE((v_item ->> 'tax_rate')::NUMERIC, 0.00) ELSE 0.00 END;
    v_line_taxable := ROUND(v_qty * v_price, 2);
    v_line_tax := ROUND((v_line_taxable * v_rate) / 100.0, 2);
    v_line_total := v_line_taxable + v_line_tax;
    v_taxable := v_taxable + v_line_taxable;
    v_tax := v_tax + v_line_tax;
    v_total := v_total + v_line_total;
  END LOOP;

  IF v_total <= 0 OR (v_inv.credited_amount + v_total) > (v_inv.grand_total + 0.01) THEN
    RAISE EXCEPTION 'Credit note amount (₹%) exceeds invoice remaining credit limit', v_total;
  END IF;

  v_cn_no := public.generate_document_number('credit_note', v_inv.financial_year_code);

  INSERT INTO public.credit_notes (
    credit_note_number, invoice_id, customer_id, financial_year_code, credit_date,
    reason, tax_enabled, taxable_amount,
    cgst_amount, sgst_amount, igst_amount, tax_amount, total_amount, status, created_by
  ) VALUES (
    v_cn_no, v_inv.id, v_inv.customer_id, v_inv.financial_year_code, CURRENT_DATE,
    p_reason, v_inv.tax_enabled, v_taxable,
    CASE WHEN NOT v_inv.is_interstate THEN ROUND(v_tax / 2.0, 2) ELSE 0.00 END,
    CASE WHEN NOT v_inv.is_interstate THEN v_tax - ROUND(v_tax / 2.0, 2) ELSE 0.00 END,
    CASE WHEN v_inv.is_interstate THEN v_tax ELSE 0.00 END,
    v_tax, v_total, 'issued', p_actor_id
  )
  RETURNING * INTO v_cn;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_qty := COALESCE((v_item ->> 'quantity')::NUMERIC, 1);
    v_price := ROUND((v_item ->> 'unit_price')::NUMERIC, 2);
    v_rate := CASE WHEN v_inv.tax_enabled THEN COALESCE((v_item ->> 'tax_rate')::NUMERIC, 0.00) ELSE 0.00 END;
    v_line_taxable := ROUND(v_qty * v_price, 2);
    v_line_tax := ROUND((v_line_taxable * v_rate) / 100.0, 2);
    v_line_total := v_line_taxable + v_line_tax;

    INSERT INTO public.credit_note_items (
      credit_note_id, description, hsn_sac_code, quantity, unit_price, tax_rate, taxable_value, tax_amount, line_total
    ) VALUES (
      v_cn.id, v_item ->> 'description', v_item ->> 'hsn_sac_code', v_qty, v_price, v_rate, v_line_taxable, v_line_tax, v_line_total
    );
  END LOOP;

  UPDATE public.invoices
  SET
    credited_amount = credited_amount + v_total,
    status = CASE
      WHEN (grand_total - amount_paid - advance_applied - (credited_amount + v_total)) <= 0.009 THEN
        CASE WHEN amount_paid > 0 THEN 'paid' ELSE 'credited' END
      ELSE status
    END,
    updated_by = p_actor_id
  WHERE id = v_inv.id;

  INSERT INTO public.ledger_entries (
    entry_date, customer_id, reference_type, reference_id,
    document_number, description, debit_amount, credit_amount, created_by
  ) VALUES (
    CURRENT_DATE, v_inv.customer_id, 'credit_note', v_cn.id,
    v_cn_no, 'Credit Note: ' || p_reason,
    0.00, v_total, p_actor_id
  );

  RETURN v_cn;
END;
$$;

-- 9. Calculate Outstanding Balance
CREATE OR REPLACE FUNCTION public.calculate_outstanding(p_customer_id UUID DEFAULT NULL)
RETURNS TABLE (
  customer_id UUID,
  total_invoiced NUMERIC(14,2),
  total_paid NUMERIC(14,2),
  total_credited NUMERIC(14,2),
  total_outstanding NUMERIC(14,2),
  overdue_amount NUMERIC(14,2)
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    i.customer_id,
    COALESCE(SUM(i.grand_total), 0.00)::NUMERIC(14,2) AS total_invoiced,
    COALESCE(SUM(i.amount_paid + i.advance_applied), 0.00)::NUMERIC(14,2) AS total_paid,
    COALESCE(SUM(i.credited_amount), 0.00)::NUMERIC(14,2) AS total_credited,
    COALESCE(SUM(i.balance_due), 0.00)::NUMERIC(14,2) AS total_outstanding,
    COALESCE(SUM(CASE WHEN i.due_date < CURRENT_DATE AND i.balance_due > 0 THEN i.balance_due ELSE 0.00 END), 0.00)::NUMERIC(14,2) AS overdue_amount
  FROM public.invoices i
  WHERE i.status NOT IN ('draft', 'cancelled')
    AND i.document_type <> 'proforma_invoice'
    AND (p_customer_id IS NULL OR i.customer_id = p_customer_id)
  GROUP BY i.customer_id;
$$;

-- 10. Generate Customer Ledger with Running Balance
CREATE OR REPLACE FUNCTION public.generate_customer_ledger(
  p_customer_id UUID,
  p_from_date DATE DEFAULT NULL,
  p_to_date DATE DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  entry_date DATE,
  reference_type TEXT,
  reference_id UUID,
  document_number TEXT,
  description TEXT,
  debit_amount NUMERIC(14,2),
  credit_amount NUMERIC(14,2),
  running_balance NUMERIC(14,2)
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH base AS (
    SELECT
      c.id,
      c.created_at::DATE AS entry_date,
      'opening_balance'::TEXT AS reference_type,
      c.id AS reference_id,
      'OPENING'::TEXT AS document_number,
      'Opening Balance'::TEXT AS description,
      CASE WHEN c.opening_balance >= 0 THEN c.opening_balance ELSE 0.00 END AS debit_amount,
      CASE WHEN c.opening_balance < 0 THEN ABS(c.opening_balance) ELSE 0.00 END AS credit_amount,
      c.created_at
    FROM public.customers c
    WHERE c.id = p_customer_id AND c.opening_balance <> 0

    UNION ALL

    SELECT
      l.id, l.entry_date, l.reference_type, l.reference_id,
      l.document_number, l.description, l.debit_amount, l.credit_amount, l.created_at
    FROM public.ledger_entries l
    WHERE l.customer_id = p_customer_id
  ),
  ordered AS (
    SELECT
      *,
      SUM(debit_amount - credit_amount) OVER (ORDER BY entry_date ASC, created_at ASC, id ASC)::NUMERIC(14,2) AS running_balance
    FROM base
  )
  SELECT id, entry_date, reference_type, reference_id, document_number, description, debit_amount, credit_amount, running_balance
  FROM ordered
  WHERE (p_from_date IS NULL OR entry_date >= p_from_date)
    AND (p_to_date IS NULL OR entry_date <= p_to_date)
  ORDER BY entry_date ASC, id ASC;
$$;

-- 11. Reporting Views
CREATE OR REPLACE VIEW public.v_outstanding_ageing
WITH (security_invoker = true) AS
SELECT
  i.id AS invoice_id,
  i.invoice_number,
  i.customer_id,
  c.customer_name,
  c.company_name,
  i.invoice_date,
  i.due_date,
  i.grand_total,
  i.amount_paid,
  i.credited_amount,
  i.balance_due,
  GREATEST((CURRENT_DATE - i.due_date), 0) AS days_overdue,
  CASE
    WHEN i.due_date >= CURRENT_DATE THEN 'Not Due'
    WHEN (CURRENT_DATE - i.due_date) BETWEEN 1 AND 30 THEN '1-30 Days'
    WHEN (CURRENT_DATE - i.due_date) BETWEEN 31 AND 60 THEN '31-60 Days'
    WHEN (CURRENT_DATE - i.due_date) BETWEEN 61 AND 90 THEN '61-90 Days'
    ELSE 'Above 90 Days'
  END AS ageing_bucket
FROM public.invoices i
JOIN public.customers c ON c.id = i.customer_id
WHERE i.status NOT IN ('draft', 'cancelled', 'paid', 'credited')
  AND i.document_type <> 'proforma_invoice'
  AND i.balance_due > 0;

REVOKE ALL ON public.v_outstanding_ageing FROM anon;
GRANT SELECT ON public.v_outstanding_ageing TO authenticated, service_role;
