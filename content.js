// ASTHRA: Advanced AI Assistant UI
console.log('%c ASTHRA Loaded ', 'background: #7c3aed; color: #fff; border-radius: 4px; padding: 2px 4px;');

let toolbar = null;
let popups = []; // Dynamic array for multiple popups
let currentToolbarState = 'minimal';
let modelList = [
    { id: 'deepseek/deepseek-r1-0528:free', name: 'DeepSeek R1' },
    { id: 'meta-llama/llama-3.3-70b-instruct:free', name: 'Llama 3.3 70B' },
    { id: 'xiaomi/mimo-v2-flash:free', name: 'Mimo v2 Flash' },
    { id: 'nvidia/nemotron-nano-12b-v2-vl:free', name: 'Nemotron Nano 12B VL' },
    { id: 'z-ai/glm-4.5-air:free', name: 'GLM 4.5 Air' },
    { id: 'nvidia/nemotron-nano-9b-v2:free', name: 'Nemotron Nano 9B' },
    { id: 'liquid/lfm-2.5-1.2b-instruct:free', name: 'LFM 2.5 1.2B' },
    { id: 'allenai/molmo-2-8b:free', name: 'Molmo 2 8B' },
    { id: 'qwen/qwen-2.5-vl-7b-instruct:free', name: 'Qwen 2.5 VL' }
];

const ICONS = {
    siderLogo: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2Z" fill="url(#grad1)"/><defs><linearGradient id="grad1" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse"><stop stop-color="#FF512F"/><stop offset="1" stop-color="#DD2476"/></linearGradient></defs><path d="M12 6C8.68629 6 6 8.68629 6 12C6 15.3137 8.68629 18 12 18C15.3137 18 18 15.3137 18 12C18 11 17.5 10.5 16.5 11.5L15 13L13.5 11.5C12.5 10.5 12 11 11 12H13V14H11V16H10V6H12Z" fill="white"/></svg>`,
    chevronDown: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>`,
    send: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g clip-path="url(#clip0_send)"><path d="M7.40005 6.32015L15.8901 3.49015C19.7001 2.22015 21.7701 4.30015 20.5101 8.11015L17.6801 16.6002C15.7801 22.3102 12.6601 22.3102 10.7601 16.6002L9.92005 14.0802L7.40005 13.2402C1.69005 11.3402 1.69005 8.23015 7.40005 6.32015Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /><path d="M10.11 13.6505L13.69 10.0605" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></g><defs><clipPath id="clip0_send"><rect width="24" height="24" fill="white"/></clipPath></defs></svg>`,
    explain: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g clip-path="url(#clip0_explain)"><path d="M17.72 21.7599C17.3 21.7599 16.95 21.4799 16.87 21.0799L16.6 19.9099C16.47 19.3499 16.03 18.9099 15.47 18.7799L14.29 18.5099C13.9 18.4299 13.62 18.0799 13.62 17.6599C13.62 17.2399 13.9 16.8899 14.3 16.8099L15.47 16.5399C16.03 16.4099 16.47 15.9699 16.6 15.4099L16.87 14.2299C16.95 13.8399 17.3 13.5599 17.72 13.5599C18.13 13.5599 18.48 13.8399 18.57 14.2399L18.84 15.4099C18.97 15.9699 19.41 16.4099 19.97 16.5399L21.15 16.8099C21.54 16.8899 21.82 17.2399 21.82 17.6599C21.82 18.0799 21.54 18.4199 21.14 18.5099L19.97 18.7799C19.41 18.9099 18.97 19.3499 18.84 19.9099L18.57 21.0899C18.49 21.4799 18.14 21.7599 17.72 21.7599ZM16.66 17.6599C17.1 17.9199 17.46 18.2899 17.72 18.7199C17.98 18.2799 18.35 17.9199 18.79 17.6599C18.35 17.3999 17.99 17.0299 17.73 16.5899C17.47 17.0299 17.1 17.3899 16.66 17.6499V17.6599Z" fill="currentColor"/><path d="M11.7501 20.41H7.83005C4.71005 20.41 2.18005 17.87 2.18005 14.76V7.88999C2.18005 4.76999 4.71005 2.23999 7.83005 2.23999H15.6801C17.1701 2.23999 18.6301 2.83999 19.6801 3.89999C20.7301 4.94999 21.3401 6.40999 21.3401 7.89999V12.84C21.3401 13.25 21.0001 13.59 20.5901 13.59C20.1801 13.59 19.8401 13.25 19.8401 12.84V7.89999C19.8401 6.80999 19.4001 5.73999 18.6201 4.95999C17.8401 4.17999 16.7701 3.73999 15.6801 3.73999H7.83005C5.54005 3.73999 3.68005 5.59999 3.68005 7.88999V14.76C3.68005 17.05 5.54005 18.91 7.83005 18.91H11.7501C12.1601 18.91 12.5001 19.25 12.5001 19.66C12.5001 20.07 12.1601 20.41 11.7501 20.41Z" fill="currentColor"/><path d="M11.7301 15.01C11.0201 15.01 10.3301 14.72 9.83008 14.22L8.32008 12.69C7.28008 11.63 7.29008 9.97002 8.32008 8.91002C9.19008 8.02002 10.7301 7.89002 11.7401 8.62002C12.7501 7.89002 14.2901 8.02002 15.1601 8.91002C16.1901 9.97002 16.1901 11.63 15.1601 12.69L13.6501 14.22C13.1601 14.72 12.4401 15.01 11.7301 15.01ZM10.1901 9.62002C9.89008 9.62002 9.59008 9.74002 9.39008 9.95002C8.93008 10.42 8.93008 11.16 9.39008 11.63L10.9001 13.16C11.3401 13.6 12.1501 13.59 12.5701 13.16L14.0801 11.63C14.5401 11.16 14.5401 10.42 14.0801 9.95002C13.6701 9.53002 12.8901 9.53002 12.4801 9.95002L12.3001 10.14C12.1601 10.29 11.9601 10.37 11.7601 10.37C11.5501 10.37 11.3601 10.29 11.2201 10.14L11.1201 10.04C11.1201 10.04 11.0501 9.98002 11.0101 9.95002C10.8001 9.74002 10.4901 9.62002 10.1901 9.62002Z" fill="currentColor"/></g><defs><clipPath id="clip0_explain"><rect width="24" height="24" fill="white"/></clipPath></defs></svg>`,
    summarize: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g clip-path="url(#clip0_summarize)"><path d="M8 5.75C7.59 5.75 7.25 5.41 7.25 5V2C7.25 1.59 7.59 1.25 8 1.25C8.41 1.25 8.75 1.59 8.75 2V5C8.75 5.41 8.41 5.75 8 5.75Z" fill="currentColor"/><path d="M16 5.75C15.59 5.75 15.25 5.41 15.25 5V2C15.25 1.59 15.59 1.25 16 1.25C16.41 1.25 16.75 1.59 16.75 2V5C16.75 5.41 16.41 5.75 16 5.75Z" fill="currentColor"/><path d="M15 11.75H7C6.59 11.75 6.25 11.41 6.25 11C6.25 10.59 6.59 10.25 7 10.25H15C15.41 10.25 15.75 10.59 15.75 11C15.75 11.41 15.41 11.75 15 11.75Z" fill="currentColor"/><path d="M12 15.75H7C6.59 15.75 6.25 15.41 6.25 15C6.25 14.59 6.59 14.25 7 14.25H12C12.41 14.25 12.75 14.59 12.75 15C12.75 15.41 12.41 15.75 12 15.75Z" fill="currentColor"/><path d="M15 22.75H9C3.38 22.75 2.25 20.1 2.25 15.82V9.65C2.25 4.91 3.85 2.98 7.96 2.75H16C20.15 2.98 21.75 4.91 21.75 9.65V16C21.75 16.41 21.41 16.75 21 16.75C20.59 16.75 20.25 16.41 20.25 16V9.65C20.25 5.29 18.8 4.41 15.96 4.25H8C5.2 4.41 3.75 5.29 3.75 9.65V15.82C3.75 19.65 4.48 21.25 9 21.25H15C15.41 21.25 15.75 21.59 15.75 22C15.75 22.41 15.41 22.75 15 22.75Z" fill="currentColor"/><path d="M15 22.75C14.9 22.75 14.81 22.73 14.71 22.69C14.43 22.57 14.25 22.3 14.25 22V19C14.25 16.58 15.58 15.25 18 15.25H21C21.3 15.25 21.58 15.43 21.69 15.71C21.81 15.99 21.74 16.31 21.53 16.53L15.53 22.53C15.39 22.67 15.20 22.75 15 22.75ZM18 16.75C16.42 16.75 15.75 17.42 15.75 19V20.19L19.19 16.75H18Z" fill="currentColor"/></g><defs><clipPath id="clip0_summarize"><rect width="24" height="24" fill="white"/></clipPath></defs></svg>`,
    translate: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g clip-path="url(#clip0_translate)"><path d="M19.06 18.6703L16.92 14.4004L14.78 18.6703" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /><path d="M15.17 17.9102H18.69" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /><path d="M16.92 21.9998C14.12 21.9998 11.84 19.7298 11.84 16.9198C11.84 14.1198 14.11 11.8398 16.92 11.8398C19.72 11.8398 22 14.1098 22 16.9198C22 19.7298 19.73 21.9998 16.92 21.9998Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /><path d="M5.02 2H8.94C11.01 2 12.01 3.00002 11.96 5.02002V8.94C12.01 11.01 11.01 12.01 8.94 11.96H5.02C3 12 2 11 2 8.92999V5.01001C2 3.00001 3 2 5.02 2Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /><path d="M9.00995 5.84961H4.94995" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /><path d="M6.96997 5.16992V5.84991" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /><path d="M7.98994 5.83984C7.98994 7.58984 6.61994 9.00983 4.93994 9.00983" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /><path d="M9.0099 9.01001C8.2799 9.01001 7.61991 8.62 7.15991 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /><path d="M2 15C2 18.87 5.13 22 9 22L7.95 20.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /><path d="M22 9C22 5.13 18.87 2 15 2L16.05 3.75" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></g><defs><clipPath id="clip0_translate"><rect width="24" height="24" fill="white"/></clipPath></defs></svg>`,
    close: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><g clip-path="url(#clip0_close)"><path d="M9.17011 15.5794C8.98011 15.5794 8.79011 15.5094 8.64011 15.3594C8.35011 15.0694 8.35011 14.5894 8.64011 14.2994L14.3001 8.63938C14.5901 8.34938 15.0701 8.34938 15.3601 8.63938C15.6501 8.92937 15.6501 9.40937 15.3601 9.69937L9.70011 15.3594C9.56011 15.5094 9.36011 15.5794 9.17011 15.5794Z" fill="currentColor"/><path d="M14.8301 15.5794C14.6401 15.5794 14.4501 15.5094 14.3001 15.3594L8.64011 9.69937C8.35011 9.40937 8.35011 8.92937 8.64011 8.63938C8.93011 8.34938 9.41011 8.34938 9.70011 8.63938L15.3601 14.2994C15.6501 14.5894 15.6501 15.0694 15.3601 15.3594C15.2101 15.5094 15.0201 15.5794 14.8301 15.5794Z" fill="currentColor"/><path d="M15 22.75H9C3.57 22.75 1.25 20.43 1.25 15V9C1.25 3.57 3.57 1.25 9 1.25H15C20.43 1.25 22.75 3.57 22.75 9V15C22.75 20.43 20.43 22.75 15 22.75ZM9 2.75C4.39 2.75 2.75 4.39 2.75 9V15C2.75 19.61 4.39 21.25 9 21.25H15C19.61 21.25 21.25 19.61 21.25 15V9C21.25 4.39 19.61 2.75 15 2.75H9Z" fill="currentColor"/></g><defs><clipPath id="clip0_close"><rect width="24" height="24" fill="white"/></clipPath></defs></svg>`,
    pin: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A.5.5 0 0 0 6.36 14L12 17.61 17.64 14a.5.5 0 0 0 .25-.55l-1.78-.9A2 2 0 0 1 15 10.76V6a2 2 0 0 1 2-2h-10a2 2 0 0 1 2 2z"/></svg>`,
    plus: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    copy: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
    volume: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`,
    refresh: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 4v6h-6"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`,
    enter: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 10l-5 5 5 5"/><path d="M20 4v7a4 4 0 0 1-4 4H4"/></svg>`,
    sparkle: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.91 5.81L21 12l-7.09 3.19L12 21l-1.91-5.81L3 12l7.09-3.19L12 3z"/></svg>`,
    dots: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="19" r="1.5"/></svg>`,
    solve: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19.83 15.6L18.69 15.86C17.87 16.05 17.23 16.69 17.04 17.51L16.77 18.65C16.74 18.77 16.57 18.77 16.54 18.65L16.28 17.51C16.09 16.69 15.45 16.05 14.63 15.86L13.49 15.59C13.37 15.56 13.37 15.39 13.49 15.36L14.63 15.1C15.45 14.91 16.09 14.27 16.28 13.45L16.55 12.31C16.58 12.19 16.75 12.19 16.78 12.31L17.04 13.45C17.23 14.27 17.87 14.91 18.69 15.1L19.83 15.37C19.95 15.4 19.95 15.57 19.83 15.6Z" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" /><path d="M12.31 18.37L9.51002 19.77C3.75002 22.65 1.40002 20.29 4.28002 14.54L5.15002 12.81C5.37002 12.37 5.37002 11.64 5.15002 11.2L4.28002 9.46001C1.40002 3.71001 3.76002 1.35001 9.51002 4.23001L18.07 8.51001C20.46 9.71001 21.36 11.37 20.78 12.92" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /><path d="M5.44 12H10.84" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>`,
    write: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g clip-path="url(#clip0_write)"><path d="M3.49994 20.4995C4.32994 21.3295 5.66994 21.3295 6.49994 20.4995L19.4999 7.49945C20.3299 6.66945 20.3299 5.32945 19.4999 4.49945C18.6699 3.66945 17.3299 3.66945 16.4999 4.49945L3.49994 17.4995C2.66994 18.3295 2.66994 19.6695 3.49994 20.4995Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /><path d="M18.01 8.99023L15.01 5.99023" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /><path d="M8.5 2.44L10 2L9.56 3.5L10 5L8.5 4.56L7 5L7.44 3.5L7 2L8.5 2.44Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" /><path d="M4.5 8.44L6 8L5.56 9.5L6 11L4.5 10.56L3 11L3.44 9.5L3 8L4.5 8.44Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" /><path d="M19.5 13.44L21 13L20.56 14.5L21 16L19.5 15.56L18 16L18.44 14.5L18 13L19.5 13.44Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" /></g><defs><clipPath id="clip0_write"><rect width="24" height="24" fill="white"/></clipPath></defs></svg>`,
    grammar: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g clip-path="url(#clip0_grammar)"><path d="M22 12.0007V12.9707C22 16.9707 20 18.9707 16 18.9707H15.5C15.19 18.9707 14.89 19.1207 14.7 19.3707L13.2 21.3707C12.54 22.2507 11.46 22.2507 10.8 21.3707L9.29999 19.3707C9.12999 19.1507 8.77 18.9707 8.5 18.9707H8C4 18.9707 2 17.9707 2 12.9707V7.9707C2 3.9707 4 1.9707 8 1.9707H16C20 1.9707 22 3.9707 22 7.9707" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round" /><path d="M8 8.69922L6 10.6992L8 12.6992" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round" /><path d="M16 8.69922L18 10.6992L16 12.6992" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round" /><path d="M13 8.36914L11 13.0292" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round" /></g><defs><clipPath id="clip0_grammar"><rect width="24" height="24" fill="white"/></clipPath></defs></svg>`,
    chat: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g clip-path="url(#clip0_chat)"><path d="M2 8C2 4 4 2 8 2H16C20 2 22 4 22 8V13C22 17 20 19 16 19H15.5C15.19 19 14.89 19.15 14.7 19.4L13.2 21.4C12.54 22.28 11.46 22.28 10.8 21.4L9.3 19.4C9.14 19.18 8.77 19 8.5 19H8C4 19 2 18 2 13V12" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round" /><path d="M15.9965 11H16.0054" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /><path d="M11.9955 11H12.0045" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /><path d="M7.99451 11H8.00349" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></g><defs><clipPath id="clip0_chat"><rect width="24" height="24" fill="white"/></clipPath></defs></svg>`,
    brain: `<svg width="20" height="20" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg"><path d="M9.5 2C7.8 2 6.4 3.4 6.4 5.1C6.4 5.3 6.4 5.6 6.5 5.8C4.5 6.3 3 8.1 3 10.3C3 11.6 3.5 12.8 4.4 13.6C3.5 14.4 3 15.6 3 16.9C3 19.7 5.2 21.9 8 21.9C9.1 21.9 10.1 21.5 11 20.9C11.9 21.5 12.9 21.9 14 21.9C16.8 21.9 19 19.7 19 16.9C19 15.6 18.5 14.4 17.6 13.6C18.5 12.8 19 11.6 19 10.3C19 8.1 17.5 6.3 15.5 5.8C15.6 5.6 15.6 5.3 15.6 5.1C15.6 3.4 14.2 2 12.5 2H9.5ZM9.5 4H12.5C13.1 4 13.6 4.5 13.6 5.1C13.6 5.7 13.1 6.2 12.5 6.2H11V8.2H15.4C16.9 8.2 18.2 9.5 18.2 11C18.2 12.5 16.9 13.8 15.4 13.8C14.8 13.8 14.3 14.3 14.3 14.9C14.3 15.5 14.8 16 15.4 16C16.9 16 18.2 17.3 18.2 18.8C18.2 20.3 16.9 21.6 15.4 21.6C13.9 21.6 12.6 20.3 12.6 18.8C12.6 18.2 12.1 17.7 11.5 17.7C10.9 17.7 10.4 18.2 10.4 18.8C10.4 20.3 9.1 21.6 7.6 21.6C6.1 21.6 4.8 20.3 4.8 18.8C4.8 17.3 6.1 16 7.6 16C8.2 16 8.7 15.5 8.7 14.9C8.7 14.3 8.2 13.8 7.6 13.8C6.1 13.8 4.8 12.5 4.8 11C4.8 9.5 6.1 8.2 7.6 8.2H8.6V6.2H11.5V5.1H9.5C8.9 5.1 8.4 4.5 8.4 3.9C8.4 3.3 8.9 2.8 9.5 2.8V4Z"/></svg>`,
    download: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>`
};

function isContextValid() {
    return typeof chrome !== 'undefined' && chrome.runtime && !!chrome.runtime.id;
}

document.addEventListener('mouseup', handleMouseUp);
document.addEventListener('mousedown', handleMouseDown);

let lastSelectionTime = 0;

function handleMouseUp(e) {
    if (!isContextValid()) return;

    const now = Date.now();
    if (now - lastSelectionTime < 300) return; // Cooldown to prevent flickering
    lastSelectionTime = now;

    const selection = window.getSelection();
    const text = selection.toString().trim();

    if (text.length > 0) {
        if (e.target.closest('.as-floating-toolbar') || e.target.closest('.as-inline-popup')) return;
        currentToolbarState = 'minimal';
        showToolbar(e.clientX, e.clientY, text);
    }
}

function handleMouseDown(e) {
    if (toolbar && !toolbar.contains(e.target)) removeToolbar();

    const activeBigBar = document.querySelector('.as-big-bar');
    if (activeBigBar && !activeBigBar.contains(e.target)) {
        activeBigBar.remove();
    }

    // Only remove unpinned popups on outside click
    popups = popups.filter(p => {
        if (!p.pinned && !p.el.contains(e.target)) {
            p.el.remove();
            return false;
        }
        return true;
    });
}

function makeDraggable(el, handleSelector) {
    let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
    const handle = handleSelector ? el.querySelector(handleSelector) : el;

    handle.onmousedown = dragMouseDown;

    function dragMouseDown(e) {
        if (e.target.tagName === 'INPUT' || e.target.closest('button') || e.target.closest('.as-clickable')) return;
        if (e.target.closest('.as-no-drag')) return;

        e.preventDefault();
        pos3 = e.clientX;
        pos4 = e.clientY;
        document.onmouseup = closeDragElement;
        document.onmousemove = elementDrag;
    }

    function elementDrag(e) {
        e.preventDefault();
        pos1 = pos3 - e.clientX;
        pos2 = pos4 - e.clientY;
        pos3 = e.clientX;
        pos4 = e.clientY;
        el.style.top = (el.offsetTop - pos2) + "px";
        el.style.left = (el.offsetLeft - pos1) + "px";
    }

    function closeDragElement() {
        document.onmouseup = null;
        document.onmousemove = null;
    }
}

function showToolbar(x, y, text) {
    removeToolbar();
    toolbar = document.createElement('div');
    toolbar.className = 'as-floating-toolbar';

    if (currentToolbarState === 'minimal') {
        renderMinimalToolbar(toolbar, x, y, text);
    } else {
        renderExpandedToolbar(toolbar, x, y, text);
    }

    document.body.appendChild(toolbar);
    makeDraggable(toolbar);
}

function renderMinimalToolbar(el, x, y, text) {
    el.style.cssText = `
        position: fixed;
        top: ${y + 10}px;
        left: ${x}px;
        background: #ffffff;
        border-radius: 12px;
        box-shadow: 0 4px 16px rgba(0,0,0,0.12);
        padding: 4px 8px;
        z-index: 2147483647;
        display: flex;
        align-items: center;
        gap: 6px;
        border: 1px solid #e5e7eb;
        cursor: grab;
        outline: none !important;
    `;

    const actions = [
        { id: 'toggle', icon: ICONS.siderLogo, label: 'Expand' },
        { id: 'Solve', icon: ICONS.solve, label: 'Solve' },
        { id: 'Summarize', icon: ICONS.summarize, label: 'Summarize' },
        { id: 'Explain', icon: ICONS.explain, label: 'Explain' },
        { id: 'Translate', icon: ICONS.translate, label: 'Translate' },
        { id: 'More', icon: ICONS.dots, label: 'More Features' }
    ];

    actions.forEach(action => {
        const btn = document.createElement('div');
        btn.className = 'as-clickable';
        btn.innerHTML = action.icon;
        btn.title = action.label;
        btn.style.cssText = `cursor: pointer; padding: 4px; display: flex; align-items: center; border-radius: 8px; color: #4b5563;`;

        if (action.id === 'toggle') {
            btn.style.background = '#f9fafb';
            btn.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)';
            btn.onclick = (e) => {
                e.stopPropagation();
                currentToolbarState = 'expanded';
                showToolbar(parseInt(el.style.left), parseInt(el.style.top), text);
            };
        } else if (action.id === 'More') {
            btn.onclick = (e) => {
                e.stopPropagation();
                showBigBar(parseInt(el.style.left), parseInt(el.style.top), text);
            };
        } else {
            btn.onclick = (e) => {
                e.stopPropagation();
                handleAction(action.id, text, x, y);
            };
        }
        el.appendChild(btn);
    });

    const divider = document.createElement('div');
    divider.style.cssText = 'width: 1px; height: 18px; background: #e5e7eb; margin: 0 4px;';
    el.appendChild(divider);

    const closeBtn = document.createElement('div');
    closeBtn.className = 'as-clickable';
    closeBtn.innerHTML = ICONS.close;
    closeBtn.style.cssText = 'cursor: pointer; padding: 6px; display: flex; align-items: center; color: #9ca3af;';
    closeBtn.onclick = removeToolbar;
    el.appendChild(closeBtn);
}

function renderExpandedToolbar(el, x, y, text) {
    el.style.cssText = `
        position: fixed;
        top: ${y}px;
        left: ${x}px;
        width: 400px;
        background: #ffffff;
        border-radius: 16px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.18);
        padding: 16px;
        z-index: 2147483647;
        font-family: 'Inter', system-ui, sans-serif;
        border: 1px solid #f3f4f6;
        display: flex;
        flex-direction: column;
        gap: 12px;
        cursor: grab;
    `;

    const preview = document.createElement('div');
    preview.style.cssText = 'font-size: 13px; color: #9ca3af; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;';
    preview.textContent = text;
    el.appendChild(preview);

    const inputArea = document.createElement('div');
    inputArea.style.cssText = 'display: flex; align-items: center; gap: 10px; background: #f9fafb; border-radius: 14px; padding: 6px 14px; border: 1px solid #f3f4f6;';

    const logoBtn = document.createElement('div');
    logoBtn.className = 'as-clickable';
    logoBtn.innerHTML = `${ICONS.siderLogo} ${ICONS.chevronDown}`;
    logoBtn.style.cssText = 'display: flex; align-items: center; gap: 4px; cursor: pointer;';

    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Ask ASTHRA with the above content';
    input.style.cssText = 'flex: 1; border: none; background: transparent; font-size: 14px; outline: none !important; padding: 10px 0; color: #111827; box-shadow: none !important;';

    const sendBtn = document.createElement('div');
    sendBtn.className = 'as-clickable';
    sendBtn.innerHTML = ICONS.send;
    sendBtn.style.cssText = 'cursor: pointer; color: #4b5563; display: flex; padding: 6px;';

    inputArea.appendChild(logoBtn);
    inputArea.appendChild(input);
    inputArea.appendChild(sendBtn);
    el.appendChild(inputArea);

    const submit = () => handleAction('Ask AI', text, x, y, input.value.trim());
    input.onkeydown = (e) => { if (e.key === 'Enter') submit(); };
    sendBtn.onclick = submit;

    setTimeout(() => input.focus(), 50);
}

function removeToolbar() {
    if (toolbar) {
        toolbar.remove();
        toolbar = null;
    }
}

function showBigBar(x, y, text) {
    removeToolbar();
    const bigBar = document.createElement('div');
    bigBar.className = 'as-floating-toolbar as-big-bar';
    bigBar.style.cssText = `
        position: fixed;
        top: ${y}px;
        left: ${x}px;
        background: #ffffff;
        border-radius: 16px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.18);
        padding: 12px;
        z-index: 2147483647;
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 8px;
        border: 1px solid #f3f4f6;
    `;

    const features = [
        { id: 'Summarize', icon: ICONS.summarize },
        { id: 'Explain', icon: ICONS.explain },
        { id: 'Translate', icon: ICONS.translate },
        { id: 'Solve', icon: ICONS.solve },
        { id: 'Write', icon: ICONS.write },
        { id: 'Chat', icon: ICONS.chat },
        { id: 'Grammar', icon: ICONS.grammar },
        { id: 'Search', icon: ICONS.send }
    ];

    features.forEach(f => {
        const item = document.createElement('div');
        item.style.cssText = 'display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 10px; cursor: pointer; border-radius: 10px; transition: background 0.2s;';
        item.innerHTML = `<div style="color: #4b5563;">${f.icon}</div><span style="font-size: 11px; font-weight: 600; color: #6b7280;">${f.id}</span>`;
        item.onclick = (e) => {
            e.stopPropagation();
            bigBar.remove();
            handleAction(f.id, text, x, y);
        };
        item.onmouseenter = () => item.style.background = '#f5f3ff';
        item.onmouseleave = () => item.style.background = 'transparent';
        bigBar.appendChild(item);
    });

    document.body.appendChild(bigBar);
    makeDraggable(bigBar);
}

async function handleAction(action, text, x, y, customPrompt = null) {
    if (!isContextValid()) {
        alert("The extension has been updated. Please refresh the page to continue using ASTHRA.");
        return;
    }

    // Auth Guard: Check if user is logged in
    const session = await new Promise(resolve => chrome.storage.local.get(['supabase_session'], (res) => resolve(res.supabase_session)));
    if (!session) {
        showAuthModal(x, y);
        return;
    }

    if (action === 'Translate') {
        const popupObj = showPopup(x, y, text, `Select target language:`, 'Translate', false, true);
        return;
    }

    let prompt = customPrompt ? `${customPrompt} (Text: "${text}")` : `${action} this: ${text}`;
    let title = customPrompt || action;

    if (action === 'Summarize') {
        // Instruct the model to ensure it understands, then output only the concise summary
        prompt = `Please read and understand the following text, then provide only a concise summary (one short paragraph) with no extra commentary. Text: "${text}"`;
        title = 'Summarize';
    }

    if (action === 'Grammar') {
        prompt = `Identify any grammar mistakes in the following text and provide the corrected version. Format the response such that the corrected sentence is clearly visible. Text: "${text}"`;
    } else if (action === 'Search') {
        prompt = `Search for information related to: "${text}". Provide a concise summary and list the main sources or citations if possible.`;
    } else if (action === 'Chat') {
        const popupObj = showPopup(x, y, text, `Hello! How can I help you with this text today?`, 'ASTHRA Chat', true);
        return;
    }

    executePrompt(prompt, text, x, y, title);
}


async function executePrompt(prompt, originalText, x, y, titleText) {
    removeToolbar();

    // Pinned Popup Persistence: Check if there's already a pinned popup
    const pinnedPopup = popups.find(p => p.pinned);

    let currentPopup;
    if (pinnedPopup) {
        currentPopup = pinnedPopup;
        // Update existing pinned popup
        const previewEl = currentPopup.el.querySelector('.as-popup-wrapper div:first-child');
        if (previewEl) {
            previewEl.textContent = originalText;
            previewEl.style.color = '#7c3aed';
            previewEl.style.fontWeight = '700';
            setTimeout(() => { previewEl.style.color = '#9ca3af'; previewEl.style.fontWeight = '400'; }, 1000);
        }
        const headerTitle = currentPopup.el.querySelector('.as-popup-header span');
        if (headerTitle) headerTitle.textContent = titleText;

        updatePopup(currentPopup.el, `ASTHRA is thinking...`, false, true);
    } else {
        currentPopup = showPopup(x, y, originalText, `Preparing answer...`, titleText);
    }

    const port = chrome.runtime.connect({ name: 'ai-stream' });
    port.postMessage({ type: 'AI_PROMPT', prompt: prompt });

    let fullAnswer = "";
    let responded = false;

    // Fallback: if streaming doesn't respond within this time, use sendMessage (non-stream)
    const fallbackMs = 8000;
    const fallbackId = setTimeout(() => {
        if (responded) return;
        try {
            chrome.runtime.sendMessage({ type: 'AI_PROMPT', prompt: prompt }, (response) => {
                responded = true;
                if (response && response.answer) {
                    updatePopup(currentPopup.el, response.answer);
                    chrome.runtime.sendMessage({
                        type: 'SAVE_CHAT',
                        title: originalText.slice(0, 30) + (originalText.length > 30 ? '...' : ''),
                        messages: [
                            { role: 'user', content: originalText },
                            { role: 'assistant', content: response.answer }
                        ]
                    });
                    if (titleText === 'Grammar') highlightCorrections(currentPopup.el);
                } else if (response && response.error) {
                    updatePopup(currentPopup.el, `Error: ${response.error}` , true);
                }
                try { port.disconnect(); } catch(e){}
            });
        } catch (e) {
            // ignore
        }
    }, fallbackMs);

    port.onMessage.addListener((msg) => {
        // mark that streaming responded so fallback won't run
        if (!responded) {
            responded = true;
            clearTimeout(fallbackId);
        }

        if (msg.type === 'chunk') {
            fullAnswer += msg.text;
            updatePopup(currentPopup.el, fullAnswer);
        } else if (msg.type === 'done') {
            updatePopup(currentPopup.el, msg.fullText);

            // Live Credit Update
            if (msg.remainingCredits !== undefined) {
                const badge = currentPopup.el.querySelector('.as-credit-val');
                if (badge) badge.textContent = msg.remainingCredits;
            }

            // Cloud Sync History
            chrome.runtime.sendMessage({
                type: 'SAVE_CHAT',
                title: originalText.slice(0, 30) + (originalText.length > 30 ? '...' : ''),
                messages: [
                    { role: 'user', content: originalText },
                    { role: 'assistant', content: msg.fullText }
                ]
            });

            if (titleText === 'Grammar') {
                highlightCorrections(currentPopup.el);
            }
            try { port.disconnect(); } catch(e){}
        } else if (msg.type === 'error') {
            if (msg.error === 'AUTH_REQUIRED') {
                if (!pinnedPopup) currentPopup.el.remove();
                showAuthModal(x, y);
            } else {
                updatePopup(currentPopup.el, `Error: ${msg.message || 'Connection failed'}`, true);
            }
            try { port.disconnect(); } catch(e){}
        }
    });
}

function showPopup(x, y, selectedText, initialContent, titleText, isChat = false, isTranslate = false) {
    const el = document.createElement('div');
    el.className = 'as-inline-popup';
    const popupId = Date.now();
    el.dataset.id = popupId;

    const width = 450;
    const offset = popups.length * 20;

    // Intelligent Viewport Adjustment
    let finalX = x - (width / 2) + offset;
    let finalY = y + 60 + offset;

    if (finalX + width > window.innerWidth - 20) finalX = window.innerWidth - width - 20;
    if (finalX < 10) finalX = 10;
    if (finalY + 300 > window.innerHeight - 20) finalY = y - 350 - offset; // Show above if no space below

    el.style.cssText = `
        position: fixed;
        top: ${finalY}px;
        left: ${finalX}px;
        width: ${width}px;
        background: #ffffff;
        border-radius: 20px;
        box-shadow: 0 15px 50px rgba(0,0,0,0.15);
        z-index: ${2147483640 + popups.length};
        font-family: 'Inter', system-ui, sans-serif;
        border: 1px solid #f3f4f6;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        animation: siderSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    `;

    const header = document.createElement('div');
    header.className = 'as-popup-header';
    header.style.cssText = 'padding: 24px 24px 12px 24px; display: flex; justify-content: space-between; align-items: center; cursor: grab;';
    header.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-weight: 800; font-size: 20px; color: #111827; letter-spacing: -0.5px;">${titleText}</span>
            <div class="as-clickable as-no-drag as-plus-btn" style="cursor:pointer; color: #9ca3af; display:flex;">${ICONS.plus}</div>
        </div>
        <div style="display: flex; gap: 16px; align-items: center;">
            <div class="as-clickable as-no-drag as-pin-btn" style="cursor:pointer; color: #9ca3af; display:flex; padding: 4px; border-radius: 6px;">${ICONS.pin}</div>
            <div class="as-clickable as-no-drag as-close-btn" style="cursor:pointer; color: #9ca3af; display:flex;">${ICONS.close}</div>
        </div>
    `;

    const wrapper = document.createElement('div');
    wrapper.className = 'as-popup-wrapper';
    wrapper.style.cssText = 'padding: 0 24px 12px 24px; flex: 1; overflow-y: auto;';

    const preview = document.createElement('div');
    preview.style.cssText = 'background: #ffffff; border: 1px solid #f3f4f6; border-radius: 12px; padding: 12px 14px; margin-bottom: 24px; font-size: 14px; color: #9ca3af; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;';
    preview.textContent = selectedText;

    const body = document.createElement('div');
    body.className = 'as-popup-body';
    body.style.cssText = 'font-size: 16px; line-height: 1.6; color: #374151; white-space: pre-wrap;';

    if (isChat) {
        body.innerHTML = `
            <div class="as-chat-messages" style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 16px;">
                <div class="as-msg as-ai" style="background: #f9fafb; padding: 10px 14px; border-radius: 12px; align-self: flex-start; max-width: 90%;">${initialContent}</div>
            </div>
            <div class="as-chat-input-area" style="display: flex; gap: 8px; align-items: center; background: #f3f4f6; padding: 8px 12px; border-radius: 12px;">
                <input type="text" class="as-chat-input" placeholder="Type a follow-up..." style="background:transparent; border:none; outline:none !important; flex:1; font-size:14px; box-shadow: none !important;">
                <div class="as-chat-send as-clickable" style="color: #7c3aed; cursor: pointer; display:flex;">${ICONS.send}</div>
            </div>
        `;
    } else if (isTranslate) {
        const langs = ['English', 'Spanish', 'French', 'German', 'Chinese', 'Japanese', 'Hindi', 'Arabic'];
        const gridHtml = langs.map(l => `<div class="as-lang-opt" style="padding: 12px; cursor: pointer; border-radius: 12px; font-weight: 700; color: #4b5563; text-align: center; border: 1px solid #f3f4f6; transition: all 0.2s;">${l}</div>`).join('');
        body.innerHTML = `
            <div style="font-size: 14px; color: #6b7280; font-weight: 600; margin-bottom: 16px;">${initialContent}</div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">${gridHtml}</div>
        `;

        setTimeout(() => {
            const opts = body.querySelectorAll('.as-lang-opt');
            opts.forEach(opt => {
                opt.onmouseenter = () => { opt.style.background = '#f5f3ff'; opt.style.borderColor = '#ddd6fe'; opt.style.color = '#7c3aed'; };
                opt.onmouseleave = () => { opt.style.background = 'transparent'; opt.style.borderColor = '#f3f4f6'; opt.style.color = '#4b5563'; };
                opt.onclick = () => {
                    const lang = opt.textContent;
                    updatePopup(el, `Translating to ${lang}...`);
                    chrome.runtime.sendMessage({
                        type: 'AI_PROMPT',
                        prompt: `Translate the following text to ${lang}: "${selectedText}"`
                    }, (response) => {
                        if (response && response.answer) updatePopup(el, response.answer);
                    });
                };
            });
        }, 0);
    } else {
        body.textContent = initialContent;
    }

    const footer = document.createElement('div');
    footer.style.cssText = 'padding: 0 24px 24px 24px; display: flex; flex-direction: column; gap: 18px;';

    // Model Selector Placeholder Logic
    const modelSelectorHtml = `
        <div class="as-model-selector" style="display: flex; align-items: center; gap: 4px; color: #7c3aed; font-weight: 700; cursor: pointer; position: relative;">
            ${ICONS.sparkle} <span>Initializing...</span> ${ICONS.chevronDown}
            <select style="position:absolute; top:0; left:0; width:100%; height:100%; opacity:0; cursor:pointer;" class="as-model-dropdown">
                ${modelList.map(m => `<option value="${m.id}">${m.name}</option>`).join('')}
            </select>
        </div>
    `;

    footer.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 13px;">
            <div class="as-continue-chat" style="display: flex; align-items: center; gap: 6px; background: #f5f3ff; padding: 6px 12px; border-radius: 8px; cursor: pointer;">
                <div style="display:flex; background: #ffffff; border-radius: 50%; width: 18px; height: 18px; align-items: center; justify-content: center; box-shadow: 0 1px 2px rgba(0,0,0,0.1);">${ICONS.siderLogo}</div>
                <span style="font-size: 12px; font-weight: 700; color: #7c3aed;">Chat</span>
            </div>
            ${modelSelectorHtml}
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 14px; border-top: 1px solid #f9fafb;">
            <div style="display: flex; align-items: center; gap: 8px;">
                <div class="as-user-avatar" style="width: 24px; height: 24px; background: #7c3aed; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 11px; cursor: pointer; text-transform: uppercase;">A</div>
                <div class="as-credit-badge" style="background: #fdf2f2; color: #ef4444; padding: 2px 8px; border-radius: 12px; font-weight: 700; font-size: 11px; display: flex; align-items: center; gap: 4px;">
                    💎 <span class="as-credit-val">...</span>
                </div>
            </div>
            <div style="display: flex; gap: 20px; align-items: center; color: #9ca3af;">
                <div class="as-refresh-btn" style="cursor:pointer; display:flex;">${ICONS.refresh}</div>
                <div class="as-volume-btn" style="cursor:pointer; display:flex;">${ICONS.volume}</div>
                <div class="as-copy-btn" style="display: flex; align-items: center; gap: 6px; background: #f3f4f6; padding: 8px 14px; border-radius: 10px; cursor: pointer; color: #111827;">
                    <span style="font-size: 14px; font-weight: 700;">Copy</span>
                    <div style="display:flex;">${ICONS.copy} ${ICONS.enter}</div>
                </div>
            </div>
        </div>
    `;

    el.appendChild(header);
    wrapper.appendChild(preview);
    wrapper.appendChild(body);
    el.appendChild(wrapper);
    el.appendChild(footer);
    document.body.appendChild(el);

    const popupObj = { id: popupId, el: el, pinned: false, text: selectedText, isChat: isChat, messages: [] };
    popups.push(popupObj);

    makeDraggable(el, '.as-popup-header');

    // Event Listeners
    el.querySelector('.as-close-btn').onclick = () => { el.remove(); popups = popups.filter(p => p.id !== popupId); };
    el.querySelector('.as-plus-btn').onclick = () => showToolbar(x + 20, y + 20, selectedText);

    if (isChat) {
        const chatInput = el.querySelector('.as-chat-input');
        const chatSend = el.querySelector('.as-chat-send');
        const msgsContainer = el.querySelector('.as-chat-messages');

        const sendMsg = () => {
            const val = chatInput.value.trim();
            if (!val) return;

            // Add user message
            const userBox = document.createElement('div');
            userBox.className = 'as-msg as-user';
            userBox.style.cssText = 'background: #7c3aed; color: white; padding: 10px 14px; border-radius: 12px; align-self: flex-end; max-width: 90%; font-size: 15px;';
            userBox.textContent = val;
            msgsContainer.appendChild(userBox);
            chatInput.value = '';

            // AI Thinking
            const aiBox = document.createElement('div');
            aiBox.className = 'as-msg as-ai';
            aiBox.style.cssText = 'background: #f9fafb; padding: 10px 14px; border-radius: 12px; align-self: flex-start; max-width: 90%; font-size: 15px;';
            aiBox.textContent = '...';
            msgsContainer.appendChild(aiBox);
            wrapper.scrollTop = wrapper.scrollHeight;

            const port = chrome.runtime.connect({ name: 'ai-stream' });
            port.postMessage({ type: 'AI_PROMPT', prompt: `Selected Context: "${selectedText}". Question: ${val}` });

            let chatAnswer = "";
            port.onMessage.addListener((msg) => {
                if (msg.type === 'chunk') {
                    chatAnswer += msg.text;
                    aiBox.textContent = chatAnswer;
                    wrapper.scrollTop = wrapper.scrollHeight;
                } else if (msg.type === 'done') {
                    aiBox.textContent = msg.fullText;
                    wrapper.scrollTop = wrapper.scrollHeight;
                    port.disconnect();
                } else if (msg.type === 'error') {
                    aiBox.textContent = "Error: " + (msg.message || "Failed");
                    port.disconnect();
                }
            });
        };

        chatSend.onclick = sendMsg;
        chatInput.onkeydown = (e) => { if (e.key === 'Enter') sendMsg(); };
    }

    const pinBtn = el.querySelector('.as-pin-btn');
    pinBtn.onclick = () => {
        popupObj.pinned = !popupObj.pinned;
        pinBtn.style.color = popupObj.pinned ? '#7c3aed' : '#9ca3af';
        pinBtn.style.background = popupObj.pinned ? '#f5f3ff' : 'transparent';
        pinBtn.querySelector('svg').style.transform = popupObj.pinned ? 'rotate(15deg) translateY(-2px)' : 'none';
        pinBtn.querySelector('svg').style.transition = 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)';
    };

    const modelSelect = el.querySelector('.as-model-dropdown');
    const modelNameSpan = el.querySelector('.as-model-selector span');

    // Initialize model from storage
    chrome.storage.sync.get(['modelId'], (res) => {
        const currentId = res.modelId || 'liquid/lfm-2.5-1.2b-instruct:free';
        modelSelect.value = currentId;
        const currentModel = modelList.find(m => m.id === currentId) || modelList[0];
        modelNameSpan.textContent = currentModel.name;
    });

    modelSelect.onchange = (ev) => {
        const selectedId = ev.target.value;
        const name = modelList.find(m => m.id === selectedId).name;
        modelNameSpan.textContent = name;
        chrome.storage.sync.set({ modelId: selectedId });
    };

    el.querySelector('.as-copy-btn').onclick = () => {
        navigator.clipboard.writeText(body.textContent).then(() => {
            const span = el.querySelector('.as-copy-btn span');
            span.textContent = 'Copied!';
            setTimeout(() => span.textContent = 'Copy', 2000);
        });
    };

    el.querySelector('.as-refresh-btn').onclick = () => handleAction(titleText, selectedText, x, y);

    el.querySelector('.as-volume-btn').onclick = () => {
        const utterance = new SpeechSynthesisUtterance(body.textContent);
        window.speechSynthesis.speak(utterance);
    };

    el.querySelector('.as-continue-chat').onclick = () => {
        chrome.runtime.sendMessage({ type: 'OPEN_SIDEBAR', text: body.textContent });
    };

    const creditVal = el.querySelector('.as-credit-val');
    const userAvatar = el.querySelector('.as-user-avatar');
    chrome.storage.local.get(['supabase_session', 'mock_credits'], (res) => {
        if (res.supabase_session && res.supabase_session.user) {
            userAvatar.textContent = (res.supabase_session.user.name || res.supabase_session.user.email)[0];
        }
        creditVal.textContent = res.mock_credits !== undefined ? res.mock_credits : 100;
    });

    return popupObj;
}

function updatePopup(el, content, isError = false, isThinking = false) {
    const body = el.querySelector('.as-popup-body');
    if (body) {
        body.style.lineHeight = '1.8';
        body.style.paddingTop = '10px';
        body.textContent = content;

        if (isThinking) {
            body.style.animation = 'asPulse 1.5s infinite ease-in-out';
            body.style.opacity = '0.7';
            body.style.color = '#7c3aed';
        } else {
            body.style.animation = 'none';
            body.style.opacity = '1';
            body.style.color = isError ? '#ef4444' : '#374151';
        }
    }
}

const style = document.createElement('style');
style.textContent = `
    @keyframes siderSlideIn {
        from { opacity: 0; transform: translateY(15px); }
        to { opacity: 1; transform: translateY(0); }
    }
    @keyframes asPulse {
        0% { opacity: 0.4; transform: scale(0.99); }
        50% { opacity: 0.7; transform: scale(1); }
        100% { opacity: 0.4; transform: scale(0.99); }
    }
    .as-clickable:hover { opacity: 0.8; }
    .as-grammar-highlight { background: #f5f3ff; color: #7c3aed; padding: 2px 6px; border-radius: 4px; font-weight: 700; border: 1px solid #ddd6fe; }
    input:focus, textarea:focus, div:focus { outline: none !important; box-shadow: none !important; }

    @keyframes asThinkingPulse {
        0% { opacity: 0.5; }
        50% { opacity: 1; }
        100% { opacity: 0.5; }
    }
    .as-thinking-pulse {
        animation: asThinkingPulse 1.5s infinite ease-in-out !important;
        color: #7c3aed !important;
        font-weight: 500;
    }
`;
document.head.appendChild(style);

function highlightCorrections(popupEl) {
    const body = popupEl.querySelector('.as-popup-body');
    if (!body) return;

    const text = body.textContent;
    // Simple regex to find text within quotes or after "Corrected:" labels
    // This can be refined based on typical AI response patterns
    const correctedPattern = /(?:Corrected|Suggestion|Result):\s*["']?([^"'\n]+)["']?/i;
    const match = text.match(correctedPattern);

    if (match && match[1]) {
        const correctedText = match[1].trim();
        body.innerHTML = text.replace(correctedText, `<span class="as-grammar-highlight">${correctedText}</span>`);
    } else {
        // Fallback: If no label, just wrap the whole thing if it's short
        if (text.length < 200) {
            body.innerHTML = `<span class="as-grammar-highlight">${text}</span>`;
        }
    }
}

function showAuthModal(x, y) {
    const modal = document.createElement('div');
    modal.className = 'as-auth-modal';
    let isLogin = false;

    const render = () => {
        const logoSvg = `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2Z" fill="url(#gradAuth)"/><defs><linearGradient id="gradAuth" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse"><stop stop-color="#FF512F"/><stop offset="1" stop-color="#DD2476"/></linearGradient></defs><path d="M12 6C8.68629 6 6 8.68629 6 12C6 15.3137 8.68629 18 12 18C15.3137 18 18 15.3137 18 12C18 11 17.5 10.5 16.5 11.5L15 13L13.5 11.5C12.5 10.5 12 11 11 12H13V14H11V16H10V6H12Z" fill="white"/></svg>`;

        modal.innerHTML = `
            <div style="margin-bottom: 24px; display: flex; justify-content: center;">
                 <div style="background: #fff; width: 72px; height: 72px; border-radius: 22px; display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 24px rgba(255, 81, 47, 0.15);">
                    ${logoSvg}
                 </div>
            </div>
            <h2 style="font-size: 26px; font-weight: 800; color: #111827; margin-bottom: 8px; letter-spacing: -0.5px;">${isLogin ? 'Welcome Back' : 'Join ASTHRA AI'}</h2>
            <p style="font-size: 15px; color: #6b7280; margin-bottom: 32px; line-height: 1.5;">${isLogin ? 'Sign in to access your cloud history and credits.' : 'Create an account to unlock 100 free credits and premium AI tools.'}</p>
            
            <div style="display: flex; flex-direction: column; gap: 14px; margin-bottom: 24px;">
                ${!isLogin ? '<input type="text" class="as-auth-name" placeholder="Full Name" style="padding: 14px 18px; border-radius: 14px; border: 1px solid #e5e7eb; font-size: 15px; outline: none; background: #f9fafb; color: #111827; transition: border-color 0.2s;">' : ''}
                <input type="email" class="as-auth-email" placeholder="Email address" style="padding: 14px 18px; border-radius: 14px; border: 1px solid #e5e7eb; font-size: 15px; outline: none; background: #f9fafb; color: #111827; transition: border-color 0.2s;">
                <input type="password" class="as-auth-pass" placeholder="Password" style="padding: 14px 18px; border-radius: 14px; border: 1px solid #e5e7eb; font-size: 15px; outline: none; background: #f9fafb; color: #111827; transition: border-color 0.2s;">
            </div>

            <button class="as-auth-submit" style="width: 100%; background: linear-gradient(135deg, #FF512F 0%, #DD2476 100%); color: white; border: none; padding: 18px; border-radius: 14px; font-size: 16px; font-weight: 700; cursor: pointer; transition: transform 0.2s, box-shadow 0.2s; box-shadow: 0 4px 12px rgba(221, 36, 118, 0.2); margin-bottom: 16px;">${isLogin ? 'Sign In' : 'Get Started Free'}</button>
            
            <p style="margin-top: 24px; font-size: 14px; color: #9ca3af; text-align: center;">${isLogin ? "Don't have an account?" : "Already a member?"} <a href="#" class="as-auth-toggle" style="color: #DD2476; font-weight: 700; text-decoration: none;">${isLogin ? 'Sign up' : 'Log in'}</a></p>
            
            <div class="as-auth-close" style="position: absolute; top: 16px; right: 16px; cursor: pointer; color: #9ca3af; padding: 4px;">${ICONS.close}</div>
        `;

        modal.querySelector('.as-auth-toggle').onclick = (e) => {
            e.preventDefault();
            isLogin = !isLogin;
            render();
        };

        modal.querySelector('.as-auth-close').onclick = closeModal;

        modal.querySelector('.as-auth-submit').onmouseenter = (e) => e.target.style.transform = 'translateY(-1px)';
        modal.querySelector('.as-auth-submit').onmouseleave = (e) => e.target.style.transform = 'translateY(0)';

        modal.querySelector('.as-auth-submit').onclick = () => {
            const email = modal.querySelector('.as-auth-email').value;
            const password = modal.querySelector('.as-auth-pass').value;
            const nameEl = modal.querySelector('.as-auth-name');
            const name = nameEl ? nameEl.value : '';

            if (!email || !password || (!isLogin && !name)) return alert('Please fill in all required fields');

            const btn = modal.querySelector('.as-auth-submit');
            btn.disabled = true;
            btn.textContent = isLogin ? 'Signing in...' : 'Creating Account...';

            chrome.runtime.sendMessage({
                type: isLogin ? 'AUTH_LOGIN' : 'AUTH_SIGNUP',
                email,
                password,
                name // Include name for signup
            }, (res) => {
                if (res.success) {
                    if (res.requiresConfirmation) {
                        alert('Please check your email to confirm your account!');
                        closeModal();
                    } else {
                        alert(isLogin ? 'Signed in successfully!' : 'Account created successfully!');
                        closeModal();
                        location.reload();
                    }
                } else {
                    alert('Error: ' + (res.error || 'Authentication failed'));
                    btn.disabled = false;
                    btn.textContent = isLogin ? 'Sign In' : 'Get Started Free';
                }
            });
        };
    };

    modal.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 380px;
        background: #ffffff;
        border-radius: 24px;
        box-shadow: 0 30px 100px rgba(0,0,0,0.25);
        z-index: 2147483647;
        padding: 32px;
        font-family: 'Inter', sans-serif;
        text-align: center;
        animation: siderFadeIn 0.3s ease-out;
    `;

    const overlay = document.createElement('div');
    overlay.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.4); backdrop-filter: blur(4px); z-index: 2147483646;';

    const closeModal = () => { modal.remove(); overlay.remove(); };
    overlay.onclick = closeModal;

    render();
    document.body.appendChild(overlay);
    document.body.appendChild(modal);
}

const authStyles = document.createElement('style');
authStyles.textContent = `
    @keyframes siderFadeIn {
        from { opacity: 0; transform: translate(-50%, -40%); }
        to { opacity: 1; transform: translate(-50%, -50%); }
    }
`;
document.head.appendChild(authStyles);

// --- Image Intelligence Features ---
let activeImage = null;
let imageOverlay = null;

function showImageOverlay(img) {
    if (activeImage === img) return;
    removeImageOverlay();

    activeImage = img;
    const rect = img.getBoundingClientRect();

    imageOverlay = document.createElement('div');
    imageOverlay.className = 'as-image-overlay';
    imageOverlay.style.cssText = `
        position: fixed;
        top: ${rect.top + window.scrollY}px;
        left: ${rect.left + window.scrollX}px;
        width: ${rect.width}px;
        height: ${rect.height}px;
        pointer-events: none;
        z-index: 2147483630;
    `;

    const brainBtn = document.createElement('div');
    brainBtn.className = 'as-img-btn as-brain-btn';
    brainBtn.innerHTML = ICONS.brain;
    brainBtn.style.cssText = `
        position: absolute;
        top: 10px;
        right: 10px;
        background: #111827;
        width: 38px;
        height: 38px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        pointer-events: auto;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        transition: transform 0.2s;
    `;

    const downloadBtn = document.createElement('div');
    downloadBtn.className = 'as-img-btn as-download-btn';
    downloadBtn.innerHTML = ICONS.download;
    downloadBtn.style.cssText = `
        position: absolute;
        bottom: 10px;
        right: 10px;
        background: rgba(0,0,0,0.5);
        backdrop-filter: blur(4px);
        width: 32px;
        height: 32px;
        border-radius: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        pointer-events: auto;
        transition: background 0.2s;
    `;

    brainBtn.onclick = (e) => {
        e.stopPropagation();
        chrome.runtime.sendMessage({ type: 'OPEN_SIDEBAR', text: `Please analyze this image: ${img.src}` });
        chrome.runtime.sendMessage({ type: 'AI_PROMPT', prompt: `Analyze the content and context of this image: ${img.src}` });
    };

    downloadBtn.onclick = (e) => {
        e.stopPropagation();
        const link = document.createElement('a');
        link.href = img.src;
        link.download = `as-image-${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    brainBtn.onmouseenter = () => brainBtn.style.transform = 'scale(1.1)';
    brainBtn.onmouseleave = () => brainBtn.style.transform = 'scale(1)';
    downloadBtn.onmouseenter = () => downloadBtn.style.background = 'rgba(0,0,0,0.7)';
    downloadBtn.onmouseleave = () => downloadBtn.style.background = 'rgba(0,0,0,0.5)';

    imageOverlay.appendChild(brainBtn);
    imageOverlay.appendChild(downloadBtn);
    document.body.appendChild(imageOverlay);
}

function removeImageOverlay() {
    if (imageOverlay) {
        imageOverlay.remove();
        imageOverlay = null;
    }
    activeImage = null;
}

document.addEventListener('mouseover', (e) => {
    const img = e.target.closest('img');
    if (img) {
        if (img.width < 50 || img.height < 50) return; // Ignore small icons/trackers
        showImageOverlay(img);
    } else if (imageOverlay && !imageOverlay.contains(e.target)) {
        removeImageOverlay();
    }
});

window.addEventListener('scroll', removeImageOverlay);
window.addEventListener('resize', removeImageOverlay);
