"use server";

import { PDFParse } from "pdf-parse";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export async function parseUploadedFile(formData: FormData): Promise<{ text: string; fileName: string }> {
  const file = formData.get("file") as File | null;
  if (!file) {
    throw new Error("No file provided.");
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("File is too large (maximum size 10 MB).");
  }

  const fileName = file.name;
  const extension = fileName.split(".").pop()?.toLowerCase();

  const buffer = Buffer.from(await file.arrayBuffer());

  if (extension === "pdf") {
    try {
      const parser = new PDFParse({ data: buffer });
      const result = await parser.getText();
      await parser.destroy();
      return { text: result.text || "", fileName };
    } catch (error) {
      console.error("PDF parsing error:", error);
      throw new Error("Failed to read PDF file.");
    }
  } else if (extension === "txt" || extension === "md") {
    const text = buffer.toString("utf-8");
    return { text, fileName };
  } else {
    throw new Error("Unsupported file format. Please use a .pdf, .txt, or .md file.");
  }
}
