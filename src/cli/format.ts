import type { RuntimeResult } from "../types/runtime.js";
export const formatResult = (result: RuntimeResult) => JSON.stringify(result, null, 2);
