"use server";

import previewSession from "@/services/sessions/preview";

async function endPreviewMode() {
  await previewSession().end();
}

export default endPreviewMode;
