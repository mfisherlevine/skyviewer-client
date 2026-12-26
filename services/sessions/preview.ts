import { ResponseCookie } from "next/dist/compiled/@edge-runtime/cookies";
import { cookies, draftMode } from "next/headers";

const previewSession = () => {
  const cookieSettings: Partial<ResponseCookie> = {
    httpOnly: true,
    sameSite: true,
    secure: true,
  };
  const tokenCookie = "previewToken";

  const draft = async () => {
    try {
      return (await draftMode()).isEnabled;
    } catch {
      return false;
    }
  };

  const start = async ({ previewToken }: { previewToken?: string }) => {
    (await draftMode()).enable();

    if (previewToken) {
      (await cookies()).set(tokenCookie, previewToken, cookieSettings);
    }
  };
  const end = async () => {
    (await draftMode()).disable();
    (await cookies()).delete(tokenCookie);
  };
  const token = async () => {
    if (await draft()) {
      return (await cookies()).get(tokenCookie)?.value;
    }
  };

  return { start, end, token };
};

export default previewSession;
