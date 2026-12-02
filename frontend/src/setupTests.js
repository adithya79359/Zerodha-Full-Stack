import "@testing-library/jest-dom";
import { TextDecoder, TextEncoder } from "util";

// CRA's Jest/jsdom predates these browser APIs required by React Router 7.
// package.json also maps its /dom export for Jest 27's older module resolver.
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;
