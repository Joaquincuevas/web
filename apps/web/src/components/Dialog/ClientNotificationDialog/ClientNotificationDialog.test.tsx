import { create } from "@bufbuild/protobuf";
import { Protobuf } from "@core/protobuf.ts";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ClientNotificationDialog } from "./ClientNotificationDialog.tsx";

const mocks = vi.hoisted(() => ({
  getClientNotification: vi.fn(),
  removeClientNotification: vi.fn(),
  sendKeyVerification: vi.fn(),
}));

vi.mock("@core/stores", () => ({ useDevice: () => mocks }));
vi.mock("@core/kmp/hooks", () => ({ useActiveClient: () => mocks }));

it("asks for the peer's one-time number instead of a key", () => {
  const nonce = 7n;
  mocks.getClientNotification.mockReturnValue(
    create(Protobuf.Mesh.ClientNotificationSchema, {
      payloadVariant: {
        case: "keyVerificationNumberRequest",
        value: { nonce, remoteLongname: "Remote Radio" },
      },
    }),
  );
  mocks.sendKeyVerification.mockResolvedValue(undefined);

  render(<ClientNotificationDialog open onOpenChange={vi.fn()} />);

  expect(screen.getByRole("dialog")).toHaveAccessibleDescription(
    /Remote Radio.*one-time security number.*Meshtastic app or on their radio's screen.*not a public, private, or admin key/,
  );
  const submit = screen.getByRole("button", { name: "Submit" });
  expect(submit).toBeDisabled();
  fireEvent.change(
    screen.getByRole("spinbutton", { name: "Security number" }),
    {
      target: { value: "123456" },
    },
  );
  fireEvent.click(submit);
  expect(mocks.sendKeyVerification).toHaveBeenCalledWith(
    Protobuf.Admin.KeyVerificationAdmin_MessageType.PROVIDE_SECURITY_NUMBER,
    0,
    nonce,
    123456,
  );
});
