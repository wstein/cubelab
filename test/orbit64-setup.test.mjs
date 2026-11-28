import assert from "node:assert/strict";
import {test} from "vitest";

import {evaluateAlgorithm} from "../src/client/playback.ts";
import {orbit64V2Token, readAmbiguousOrbit64} from "../src/client/orbit64Setup.ts";
import * as FaceletCodec from "../src/State/FaceletCodec.res.mjs";
import * as MoveExecutor from "../src/Move/MoveExecutor.res.mjs";
import * as Orbit64State from "../src/State/Orbit64State.res.mjs";

const fiveToken = "TMnmn7kfLHDZWoY7HKmgU1a0S-BcPffcGWOh2gDJ2w";

const parseAlgorithm = (value) => {
  const evaluated = evaluateAlgorithm(5, "Wide", "Modern", value);
  if (evaluated.TAG === "Error") return evaluated;
  return {TAG: "Ok", _0: {state: evaluated._0.finalState, label: "Algorithm"}};
};

const decodeToken = (token) => {
  const decoded = Orbit64State.decodeState(token);
  return decoded.TAG === "Ok"
    ? {TAG: "Ok", _0: {state: decoded._0, label: "Orbit64"}}
    : {TAG: "Error", _0: Orbit64State.describeError(decoded._0)};
};

test("a 42-character padded R2 is the move unless Orbit64 is selected", () => {
  const padded = "R" + "0".repeat(40) + "2";
  assert.equal(padded.length, 42);
  const plain = MoveExecutor.parseAndApply(5, "R2");
  assert.equal(plain.TAG, "Ok");

  const automatic = readAmbiguousOrbit64(padded, padded, 42, false, parseAlgorithm, decodeToken);
  assert.equal(automatic.TAG, "Ok");
  assert.equal(automatic._0.label, "Algorithm");
  assert.equal(FaceletCodec.render(automatic._0.state), FaceletCodec.render(plain._0));

  const forced = readAmbiguousOrbit64(padded, padded, 42, true, parseAlgorithm, decodeToken);
  assert.notEqual(forced._0.label, "Algorithm");
  if (forced.TAG === "Ok") {
    assert.equal(forced._0.label, "Orbit64");
    assert.notEqual(FaceletCodec.render(forced._0.state), FaceletCodec.render(plain._0));
  } else {
    assert.equal(forced.TAG, "Error");
    assert.doesNotMatch(String(forced._0), /V1/);
  }
});

test("a V2 token that is not a move stays a token in automatic mode", () => {
  const read = readAmbiguousOrbit64(fiveToken, fiveToken, 42, false, parseAlgorithm, decodeToken);
  assert.equal(read.TAG, "Ok");
  assert.equal(read._0.label, "Orbit64");
  const decoded = Orbit64State.decodeState(fiveToken);
  assert.equal(FaceletCodec.render(read._0.state), FaceletCodec.render(decoded._0));
});

test("a different length is left for the other readers", () => {
  assert.equal(readAmbiguousOrbit64("R2", "R2", 42, false, parseAlgorithm, decodeToken), null);
});

test("an orbit64v2 label is the token and a bare move is not", () => {
  assert.equal(orbit64V2Token(`orbit64v2:${fiveToken}`), fiveToken);
  assert.equal(orbit64V2Token("orbit64v2:"), "");
  assert.equal(orbit64V2Token("R2"), null);
});

test("an explicit Orbit64 choice rejects R2 on a 5×5", () => {
  const read = readAmbiguousOrbit64("R2", "R2", 42, true, parseAlgorithm, decodeToken);
  assert.equal(read.TAG, "Error");
  assert.equal(read._0, "Invalid Orbit64 token for the selected cube size.");
  const plain = parseAlgorithm("R2");
  assert.equal(plain.TAG, "Ok");
  assert.equal(plain._0.label, "Algorithm");
});
