const builds = [
  {
    "sha": "6f718e4db5edb4f496f053c01a49b9951da1fe2b",
    "checks": [
      {
        "scenario": "base",
        "exit": 0,
        "line": "PASS Fern: 2 (expected 2) · Moss: 1 (expected 1)"
      },
      {
        "scenario": "transfer",
        "exit": 0,
        "line": "PASS Fern: 3 (expected 3) · Moss: 1 (expected 1)"
      }
    ]
  },
  {
    "sha": "528decf424623d0dd4ba0139064fcd6b0f0bc74f",
    "checks": [
      {
        "scenario": "base",
        "exit": 1,
        "line": "FAIL Fern: 2 (expected 2) · Moss: 0 (expected 1)"
      },
      {
        "scenario": "transfer",
        "exit": 1,
        "line": "FAIL Fern: 3 (expected 3) · Moss: 0 (expected 1)"
      }
    ]
  },
  {
    "sha": "f12f7b273f52371ed27fec4ca32a6de30956934f",
    "checks": [
      {
        "scenario": "base",
        "exit": 0,
        "line": "PASS Fern: 2 (expected 2) · Moss: 1 (expected 1)"
      },
      {
        "scenario": "transfer",
        "exit": 0,
        "line": "PASS Fern: 3 (expected 3) · Moss: 1 (expected 1)"
      }
    ]
  }
];
if(typeof module!=="undefined") module.exports=builds;
