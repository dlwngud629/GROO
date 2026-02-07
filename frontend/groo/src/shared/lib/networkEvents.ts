export const NETWORK_ERROR_EVENT = "groo:network-error";

export const emitNetworkErrorEvent = () => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(NETWORK_ERROR_EVENT));
};

