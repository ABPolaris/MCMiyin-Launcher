import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Instance } from "../../api/types";
import { InstanceNameSheet } from "./InstanceActionSheets";

const app = vi.hoisted(() => ({
  renameInstance: vi.fn(),
  duplicateInstance: vi.fn(),
}));

vi.mock("../../state/AppState", () => ({
  useAppState: () => app,
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let host: HTMLElement | null = null;

beforeEach(() => {
  app.renameInstance.mockReset();
  app.duplicateInstance.mockReset();
});

afterEach(async () => {
  if (root) {
    await act(async () => {
      root?.unmount();
    });
  }
  host?.remove();
  root = null;
  host = null;
  document.body.innerHTML = "";
});

async function flush(rounds = 4): Promise<void> {
  for (let round = 0; round < rounds; round += 1) {
    await act(async () => {
      await Promise.resolve();
    });
  }
}

function makeInstance(id: string): Instance {
  return {
    id,
    name: id,
    version: "1.20.1",
    loader: "fabric",
    path: "/versions/" + id,
  };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

interface SheetProps {
  mode: "rename" | "duplicate";
  instance: Instance;
  existing: string[];
  onClose: () => void;
}

async function renderSheet(props: SheetProps): Promise<void> {
  if (!host) {
    host = document.createElement("div");
    document.body.appendChild(host);
    root = createRoot(host);
  }
  await act(async () => {
    root?.render(createElement(InstanceNameSheet, props));
  });
  await flush(2);
}

function sheetButton(text: string): HTMLButtonElement | undefined {
  return [...document.body.querySelectorAll<HTMLButtonElement>(".sheet button")].find(
    (button) => (button.textContent ?? "").trim() === text,
  );
}

async function typeInto(input: HTMLInputElement, value: string): Promise<void> {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  await act(async () => {
    setter?.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await flush(2);
}

describe("InstanceNameSheet", () => {
  it("重命名成功后刷新实例列表时不会误报名称已存在", async () => {
    const pending = deferred<boolean>();
    app.renameInstance.mockReturnValue(pending.promise);
    const onClose = vi.fn();
    const target = makeInstance("old-name");
    await renderSheet({
      mode: "rename",
      instance: target,
      existing: [target.id],
      onClose,
    });

    const input = document.body.querySelector<HTMLInputElement>(".sheet input")!;
    await typeInto(input, "new-name");
    await act(async () => {
      sheetButton("确定")!.click();
    });
    await flush(2);
    expect(app.renameInstance).toHaveBeenCalledWith("old-name", "new-name");

    // AppState 在返回成功前已经刷新实例列表，此时弹窗尚未关闭。
    await renderSheet({
      mode: "rename",
      instance: target,
      existing: [target.id, "new-name"],
      onClose,
    });

    expect(document.body.textContent).not.toContain("实例名称已存在");
    expect(document.body.querySelector<HTMLInputElement>(".sheet input")?.disabled).toBe(true);

    await act(async () => {
      pending.resolve(true);
    });
    await flush(2);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("复制成功后刷新实例列表时不会误报名称已存在", async () => {
    const pending = deferred<boolean>();
    app.duplicateInstance.mockReturnValue(pending.promise);
    const onClose = vi.fn();
    const target = makeInstance("old-name");
    await renderSheet({
      mode: "duplicate",
      instance: target,
      existing: [target.id],
      onClose,
    });

    await act(async () => {
      sheetButton("确定")!.click();
    });
    await flush(2);
    expect(app.duplicateInstance).toHaveBeenCalledWith("old-name", "old-name-copy");

    await renderSheet({
      mode: "duplicate",
      instance: target,
      existing: [target.id, "old-name-copy"],
      onClose,
    });
    expect(document.body.textContent).not.toContain("实例名称已存在");

    await act(async () => {
      pending.resolve(true);
    });
    await flush(2);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("修改为其他已有实例名时仍显示错误并禁用确定", async () => {
    app.renameInstance.mockResolvedValue(true);
    const target = makeInstance("old-name");
    await renderSheet({
      mode: "rename",
      instance: target,
      existing: [target.id, "taken"],
      onClose: vi.fn(),
    });

    const input = document.body.querySelector<HTMLInputElement>(".sheet input")!;
    await typeInto(input, "taken");

    expect(document.body.textContent).toContain("实例名称已存在");
    expect(sheetButton("确定")?.disabled).toBe(true);
  });
});
