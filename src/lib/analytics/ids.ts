type Id = string | null | undefined;

function clean(value: Id, format: RegExp) {
  const id = value?.trim();
  return id && format.test(id) ? id : undefined;
}

// Never send whitespace or interpolate arbitrary values into inline scripts.
export function analyticsIds(input: { gaId?: Id; gtmId?: Id; clarityId?: Id }) {
  return {
    gaId: clean(input.gaId, /^G-[A-Z0-9]{4,32}$/),
    gtmId: clean(input.gtmId, /^GTM-[A-Z0-9]{4,32}$/),
    clarityId: clean(input.clarityId, /^(?!undefined$|null$|false$|true$)[a-z0-9]{5,32}$/i),
  };
}
