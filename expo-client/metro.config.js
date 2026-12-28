const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Worker threads also work in Windows environments that restrict child processes.
config.transformer.unstable_workerThreads = true;

module.exports = config;
