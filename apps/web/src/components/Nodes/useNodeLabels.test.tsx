import { makeRow, NOW } from "@core/nodes/testNodes.ts";
import frenchNodes from "@public/i18n/locales/fr-FR/nodes.json" with { type: "json" };
import { renderHook } from "@testing-library/react";
import { createInstance } from "i18next";
import type { PropsWithChildren } from "react";
import { I18nextProvider } from "react-i18next";
import { expect, it } from "vitest";
import { useNodeLabels } from "./useNodeLabels.ts";

it("uses the French locale for directly heard nodes", async () => {
  const i18n = createInstance();
  await i18n.init({
    lng: "fr-FR",
    fallbackLng: false,
    resources: { "fr-FR": { nodes: frenchNodes } },
  });
  const { result } = renderHook(() => useNodeLabels(NOW), {
    wrapper: ({ children }: PropsWithChildren) => (
      <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
    ),
  });
  const row = makeRow({ num: 1, hopsAway: 0 });
  expect(result.current.hops(row)).toBe("Direct");
  expect(result.current.hopsValue(row)).toBe("Direct");
});
