import {
  DynamicForm,
  type DynamicFormFormInit,
} from "@components/Form/DynamicForm.tsx";
import { useWaitForConfig } from "@core/hooks/useWaitForConfig.ts";
import type { ModuleConfig } from "@core/kmp/configEditor.ts";
import { useConfigEditor, useSignal } from "@core/kmp/hooks";
import { constantSignal } from "@core/kmp/signals.ts";
import { useDevice } from "@core/stores";
import { useTranslation } from "react-i18next";
import { z } from "zod/v4";

const uint32 = z
  .union([z.number(), z.string().min(1)])
  .pipe(z.coerce.number<number | string>().int().min(0).max(0xffffffff));
const validationSchema = z.object({
  positionMinIntervalSecs: uint32,
  nodeinfoDirectResponseMaxHops: uint32,
  rateLimitWindowSecs: uint32,
  rateLimitMaxPackets: uint32,
  unknownPacketThreshold: uint32,
});
type TrafficManagementValues = z.infer<typeof validationSchema>;

const EMPTY_MODULES = constantSignal<ModuleConfig>({});

export function TrafficManagement({
  onFormInit,
}: {
  onFormInit: DynamicFormFormInit<TrafficManagementValues>;
}) {
  useWaitForConfig({ moduleConfigCase: "trafficManagement" });
  const { t } = useTranslation("moduleConfig");
  const { moduleConfig, getEffectiveModuleConfig } = useDevice();
  const editor = useConfigEditor();
  const modules = useSignal(editor?.modules ?? EMPTY_MODULES);
  const values =
    modules.trafficManagement ?? getEffectiveModuleConfig("trafficManagement");

  return (
    <DynamicForm<TrafficManagementValues>
      onFormInit={onFormInit}
      onSubmit={(data) => editor?.setModuleSection("trafficManagement", data)}
      validationSchema={validationSchema}
      defaultValues={moduleConfig.trafficManagement}
      values={values}
      fieldGroups={[
        {
          label: t("page.tabTrafficManagement"),
          description: t("trafficManagement.description"),
          fields: [
            {
              type: "number",
              name: "positionMinIntervalSecs",
              label: t("trafficManagement.positionMinIntervalSecs.label"),
              description: t(
                "trafficManagement.positionMinIntervalSecs.description",
              ),
              properties: { suffix: t("unit.second.plural") },
            },
            {
              type: "number",
              name: "nodeinfoDirectResponseMaxHops",
              label: t("trafficManagement.nodeinfoDirectResponseMaxHops.label"),
              description: t(
                "trafficManagement.nodeinfoDirectResponseMaxHops.description",
              ),
            },
            {
              type: "number",
              name: "rateLimitWindowSecs",
              label: t("trafficManagement.rateLimitWindowSecs.label"),
              description: t(
                "trafficManagement.rateLimitWindowSecs.description",
              ),
              properties: { suffix: t("unit.second.plural") },
            },
            {
              type: "number",
              name: "rateLimitMaxPackets",
              label: t("trafficManagement.rateLimitMaxPackets.label"),
              description: t(
                "trafficManagement.rateLimitMaxPackets.description",
              ),
            },
            {
              type: "number",
              name: "unknownPacketThreshold",
              label: t("trafficManagement.unknownPacketThreshold.label"),
              description: t(
                "trafficManagement.unknownPacketThreshold.description",
              ),
            },
          ],
        },
      ]}
    />
  );
}
