// Prints every clip the app needs as JSON, for make-audio.py.
const fs = require("fs"), vm = require("vm");
const src = ["words", "connectors", "content", "logic"].map(f => fs.readFileSync(`${__dirname}/../js/${f}.js`, "utf8")).join("\n");
process.stdout.write(vm.runInNewContext(src + "\n;JSON.stringify(allAudio().map(c => ({ ...c, file: audioFile(c.who, c.text) })))"));
