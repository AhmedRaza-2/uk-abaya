const s = { width: 22, height: 22, viewBox: "0 0 24 24", "aria-hidden": true } as const;
const l = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" } as const;
export const WhatsApp = () => (
  <svg {...s} fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.300-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.7 1c-.2.1-.3.200-.5.100a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.2-.4.700-1.300v-.4l-.8-1.900c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.300-.9.900-.9 2.100s.9 2.500 1 2.600c.1.200 1.800 2.800 4.400 3.900 1.600.7 2.300.7 3.100.6.500-.1 1.500-.6 1.700-1.200.200-.6.200-1.100.200-1.200-.1-.200-.3-.200-.5-.300Z" /></svg>
);
export const Bag = () => <svg {...s} {...l}><path d="M5 8h14l1 13H4L5 8Z" /><path d="M8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500" /></svg>;
export const Close = () => <svg {...s} {...l}><path d="M6 6l12 12M18 6 6 18" /></svg>;
export const Plus = () => <svg {...s} {...l}><path d="M12 5v14M5 12h14" /></svg>;
export const Minus = () => <svg {...s} {...l}><path d="M5 12h14" /></svg>;
export const Check = () => <svg {...s} {...l}><path d="m5 12.500 4.500 4.500L19 7.500" /></svg>;
export const Menu = () => <svg {...s} {...l}><path d="M4 8h16M4 16h16" /></svg>;
export const Turn = () => <svg {...s} {...l}><path d="M9 14 4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" /></svg>;
