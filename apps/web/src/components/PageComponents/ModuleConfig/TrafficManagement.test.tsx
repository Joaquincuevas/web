import { renderSettingsForm } from "@app/tests/renderSettingsForm.tsx";
import { create } from "@bufbuild/protobuf";
import { Protobuf } from "@core/protobuf.ts";
import { supportedModuleTabs } from "@pages/Settings/ModuleConfig.tsx";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import { TrafficManagement } from "./TrafficManagement.tsx";

it("offers Traffic Management only on firmware with the current settings and module enabled", () => {
  const hasTrafficManagement = (version?: string, excludedModules = 0) =>
    supportedModuleTabs(excludedModules, version).some(
      (tab) => tab.key === "trafficManagement",
    );

  expect(hasTrafficManagement()).toBe(false);
  expect(hasTrafficManagement("2.8.0")).toBe(false);
  expect(hasTrafficManagement("2.8.1.abc1234")).toBe(true);
  expect(
    hasTrafficManagement(
      "2.8.1",
      Protobuf.Mesh.ExcludedModules.TRAFFICMANAGEMENT_CONFIG,
    ),
  ).toBe(false);
});

it("saves the updated traffic management fields without losing untouched fields", async () => {
  const { editor, radio } = renderSettingsForm(
    <TrafficManagement onFormInit={() => {}} />,
    {
      moduleConfig: [
        create(Protobuf.ModuleConfig.ModuleConfigSchema, {
          payloadVariant: {
            case: "trafficManagement",
            value: {
              positionMinIntervalSecs: 21600,
              nodeinfoDirectResponseMaxHops: 1,
              rateLimitWindowSecs: 30,
              rateLimitMaxPackets: 10,
              unknownPacketThreshold: 5,
            },
          },
        }),
      ],
    },
  );

  const windowField = await screen.findByRole("spinbutton", {
    name: "Rate-limit window",
  });
  expect(windowField).toHaveValue(30);
  fireEvent.change(windowField, { target: { value: "-1" } });
  await waitFor(() =>
    expect(windowField).toHaveAttribute("aria-invalid", "true"),
  );
  expect(editor.dirtyModuleSections.value).not.toContain("trafficManagement");
  fireEvent.change(windowField, { target: { value: "0" } });

  await waitFor(() =>
    expect(editor.dirtyModuleSections.value).toContain("trafficManagement"),
  );
  expect((await editor.commit()).status).toBe("ok");
  expect(radio.sentModuleConfig("trafficManagement")?.value).toMatchObject({
    positionMinIntervalSecs: 21600,
    nodeinfoDirectResponseMaxHops: 1,
    rateLimitWindowSecs: 0,
    rateLimitMaxPackets: 10,
    unknownPacketThreshold: 5,
  });
});
