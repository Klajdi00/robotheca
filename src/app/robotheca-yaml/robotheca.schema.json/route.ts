import schema from "../../../../spec/robotheca.schema.json";

// The robotheca.yaml 1.0 schema (spec/robotheca.schema.json), at the
// address its $id names, for tools that check files. Apache-2.0.
export function GET() {
  return Response.json(schema, {
    headers: {
      "Content-Type": "application/schema+json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
