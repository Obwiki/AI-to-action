import EventEmitter from "node:events";
import type { RuntimeEvent } from "../types/runtime.js";

export class RuntimeEventBus {
  private readonly emitter = new EventEmitter();
  private readonly events: RuntimeEvent[] = [];

  emit(event: RuntimeEvent): void {
    this.events.push(event);
    this.emitter.emit(event.type, event);
    this.emitter.emit("*", event);
  }

  on(type: string, handler: (event: RuntimeEvent) => void): void {
    this.emitter.on(type, handler);
  }

  all(): RuntimeEvent[] {
    return [...this.events];
  }
}
