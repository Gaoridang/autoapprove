export function isPdfFile(file: File): boolean {
  return file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
}

export async function loadSamplePdf(): Promise<File> {
  const response = await fetch("/sample-start-packet.pdf");
  if (!response.ok) {
    throw new Error("Could not load the sample PDF.");
  }
  const blob = await response.blob();
  return new File([blob], "sample-start-packet.pdf", {
    type: "application/pdf",
  });
}
