#!/usr/bin/env node
import { principal } from '../src/cli.js';

process.exitCode = principal(process.argv.slice(2));
