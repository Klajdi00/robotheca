// XML from repositories and uploads may not declare a DTD or entities: no
// external entity can be resolved and no entity expansion can blow up memory
// ("billion laughs"), whatever the parser (docs/SECURITY.md §1.2). Checked
// before parsing, on the server and in the browser.

const DTD = /<!\s*(DOCTYPE|ENTITY)\b/i;

export class XmlDtdError extends Error {
  constructor() {
    super("DTDs and entity declarations are not allowed");
    this.name = "XmlDtdError";
  }
}

export function assertNoDtd(xml: string): void {
  if (DTD.test(xml)) throw new XmlDtdError();
}
