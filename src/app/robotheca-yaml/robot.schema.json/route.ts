import schema from "../../../../spec/robot.schema.json";

// The robot.yaml 0.1 schema (spec/robot.schema.json), unchanged: files that
// say format_version "0.1" are checked against it. Apache-2.0.
export function GET() {
  return Response.json(schema, {
    headers: {
      "Content-Type": "application/schema+json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
