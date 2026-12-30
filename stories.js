'use strict';
const films = [
  {
    title:'The Late Arrival', source:'crates.io', date:'28 Nov', number:15323,
    url:'https://github.com/rust-lang/crates.io/pull/15323',
    line:'I opened version two. Version one arrived last.',
    note:'The address bar says v2. The file path says src/lib.rs. Both can look right while the code on screen belongs to v1. That little contradiction is why I kept this pull request.',
    lab:'Both requests are in flight. The v2 response arrives at 400 ms. Change when v1 gets back. At a tie the model delivers v1 first.',
    patch:'The proposed change cancels the old request and ignores late work. Here the guard discards results for the previous version.',
    label:'v1 arrival',unit:' ms',steps:['After first','After last'],
    rule:'Keep the old request open, then change versions.',
    intro:['Same path, twice.','Two versions request src/lib.rs. The train carries the first response to arrive.'],
    end:['The wrong file.','The path still matches. The slower v1 replaces v2 under a v2 heading.'],
    fixed:['The right file.','A version check keeps the old response off screen. v2 stays in the viewer.'],
    quiet:['No stale ending.','v1 gets processed first. Let it arrive after 400 ms to see the overwrite.']
  },{
    title:'Vanishing Type', source:'prompt_toolkit', date:'20 Dec',number:2210,
    url:'https://github.com/prompt-toolkit/python-prompt-toolkit/pull/2210',
    line:'The first redraw worked. The next one erased the line.',
    note:'I can fit the test input in four characters. The middle one takes two columns, so a window can start halfway through it. I like how little you need to make a real terminal lose its place.',
    lab:'The cached line is a界bc. The glyph 界 takes two cells. A three-cell window leaves a space for a clipped half. Each · is one empty cell.',
    patch:'The old draw consumes the cached list as it scrolls. The proposal walks the list without mutating it. This small model gives each fixed draw its own copy.',
    label:'Cells skipped',unit:'',steps:['First draw','Second draw'],
    rule:'Draw from the very same cache twice.',
    intro:['Three cells.','The sign reads a界bc through a narrow window. A dot in the readout means a blank cell.'],
    end:['The letters left.','The first draw ate part of the cached line. The second draw scrolls past what’s left.'],
    fixed:['Still there.','Leave the cache alone and the same three cells survive both draws.']
  },{
    title:'The Last Shift', source:'Triton', date:'24 Dec',number:13412,
    url:'https://github.com/triton-lang/triton/pull/13412',
    line:'The bits looked right until I used them again.',
    note:'If I had room for a single frame, I’d keep this one. Put the two first results next to each other. At a shift of 28, every window is lit in both. The only clue is the type, which you can’t see in a row of lights.',
    lab:'Start with signed −4 and an unsigned shift count. Read 32 windows from left to right, top row first. The first arithmetic shift should leave an unsigned value for the next operation.',
    patch:'The interpreter proposal preserves the promoted unsigned type. Here JavaScript’s >>> fills the next shift with zeroes. The old >> repeats the sign bit. This is a 32-bit illustration, not a GPU run.',
    label:'Shift count',unit:' bits',steps:['Shift once','Shift again'],
    rule:'Use the result again before trusting the bits.',
    intro:['Same lights.','−4 shifts right. The windows show the first 32 bits. The next shift will reveal their type.'],
    end:['A sign lives on.','The second shift still treats the value as signed. Ones enter from the left.'],
    fixed:['Zeroes enter.','Keep the first result unsigned. The next shift fills the left side with zeroes.']
  },{
    title:'Crossed Signals',source:'ONNX',date:'24 Dec',number:9170,
    url:'https://github.com/onnx/onnx/pull/9170',
    line:'I reversed two connections. The prediction flipped.',
    note:'This one gave me a very uncomfortable pair of results. Both models passed validation in the reported example. One predicted class 1. The other predicted class 0. All that changed was the order of two instructions.',
    lab:'Wire [x, −1] and its negative into the same input, scores. Pick the index of the larger score. Now reverse the wiring order. Ties pick the first index.',
    patch:'The last connection used to win. The proposal rejects conflicting sources before prediction. Identical pairs and one source feeding different inputs remain valid.',
    label:'First score x',unit:'',steps:['Pos then neg','Neg then pos'],
    rule:'Swap the order of two instructions.',
    intro:['Two senders.','Both towers feed the same input. The receiver takes the last signal it gets.'],
    end:['Class flipped.','The same two connections gave different answers. Only their order changed.'],
    fixed:['Conflict caught.','Reject both ambiguous orders. This time the useful result is an error.'],
    quiet:['A hidden tie.','With x = −1, both scores tie. Try any other x to make the ordering problem visible.']
  }
];
