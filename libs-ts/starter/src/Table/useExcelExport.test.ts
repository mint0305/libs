import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useExcelExport } from "./useExcelExport";

describe("useExcelExport", () => {
  it("starts with exporting=false", () => {
    const { result } = renderHook(() => useExcelExport({ exportFn: vi.fn() }));
    expect(result.current.exporting).toBe(false);
  });

  it("calls exportFn and triggers download on success", async () => {
    const blob = new Blob(["test"], { type: "application/octet-stream" });
    const exportFn = vi.fn().mockResolvedValue(blob);
    const createElementSpy = vi.spyOn(document, "createElement");
    const urlSpy = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:test");
    const revokeSpy = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});

    const { result } = renderHook(() => useExcelExport({ exportFn, filename: "test.xlsx" }));

    await act(async () => {
      await result.current.handleExport();
    });

    expect(exportFn).toHaveBeenCalledOnce();
    expect(result.current.exporting).toBe(false);
    expect(createElementSpy).toHaveBeenCalledWith("a");
    expect(urlSpy).toHaveBeenCalledWith(blob);
    expect(revokeSpy).toHaveBeenCalled();

    createElementSpy.mockRestore();
    urlSpy.mockRestore();
    revokeSpy.mockRestore();
  });

  it("resets exporting on error", async () => {
    const exportFn = vi.fn().mockRejectedValue(new Error("fail"));
    const { result } = renderHook(() => useExcelExport({ exportFn }));

    await act(async () => {
      await result.current.handleExport();
    });

    expect(result.current.exporting).toBe(false);
  });
});
