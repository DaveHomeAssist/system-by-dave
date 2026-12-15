// Compatibility entry for existing local producer workflows.
const builder = require('./build_gear_reference.js');
if (require.main === module) builder.main();
module.exports = builder;
