#!/usr/bin/env node

/**
 * Requirements Checker for Shodh-a-Code Platform
 * Checks if all required software is installed and properly configured
 */

const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function colorize(text, color) {
  return `${colors[color]}${text}${colors.reset}`;
}

function printStatus(message, status) {
  const icon = status ? '✅' : '❌';
  const color = status ? 'green' : 'red';
  console.log(`${icon} ${colorize(message, color)}`);
}

function printInfo(message) {
  console.log(`🔍 ${colorize(message, 'blue')}`);
}

function printWarning(message) {
  console.log(`⚠️  ${colorize(message, 'yellow')}`);
}

function printError(message) {
  console.log(`❌ ${colorize(message, 'red')}`);
}

function checkCommand(command, versionFlag = '--version') {
  try {
    const output = execSync(`${command} ${versionFlag}`, { 
      encoding: 'utf8', 
      stdio: 'pipe' 
    });
    return { installed: true, version: output.trim() };
  } catch (error) {
    return { installed: false, version: null };
  }
}

function checkDocker() {
  printInfo('Checking Docker installation...');
  const docker = checkCommand('docker');
  
  if (!docker.installed) {
    printError('Docker is not installed');
    console.log('📥 Download from: https://www.docker.com/products/docker-desktop/');
    return false;
  }
  
  printStatus(`Docker is installed (${docker.version})`, true);
  
  // Check if Docker is running
  try {
    execSync('docker info', { stdio: 'pipe' });
    printStatus('Docker is running', true);
    return true;
  } catch (error) {
    printError('Docker is not running');
    console.log('Please start Docker Desktop and try again');
    return false;
  }
}

function checkDockerCompose() {
  printInfo('Checking Docker Compose...');
  const compose = checkCommand('docker-compose');
  
  if (!compose.installed) {
    printError('Docker Compose is not available');
    console.log('📥 Installation: https://docs.docker.com/compose/install/');
    return false;
  }
  
  printStatus(`Docker Compose is available (${compose.version})`, true);
  return true;
}

function checkNode() {
  printInfo('Checking Node.js installation...');
  const node = checkCommand('node');
  
  if (!node.installed) {
    printError('Node.js is not installed');
    console.log('📥 Download from: https://nodejs.org/');
    return false;
  }
  
  // Check version
  const version = node.version.replace('v', '');
  const majorVersion = parseInt(version.split('.')[0]);
  
  if (majorVersion < 18) {
    printError(`Node.js version 18+ is required. Current version: ${node.version}`);
    console.log('Please upgrade Node.js to version 18 or higher');
    return false;
  }
  
  printStatus(`Node.js is installed (${node.version})`, true);
  return true;
}

function checkNpm() {
  printInfo('Checking npm...');
  const npm = checkCommand('npm');
  
  if (!npm.installed) {
    printError('npm is not available');
    console.log('Please reinstall Node.js');
    return false;
  }
  
  printStatus(`npm is available (${npm.version})`, true);
  return true;
}

function checkGit() {
  printInfo('Checking Git...');
  const git = checkCommand('git');
  
  if (!git.installed) {
    printWarning('Git is not installed (optional but recommended)');
    console.log('📥 Download from: https://git-scm.com/');
    return false;
  }
  
  printStatus(`Git is installed (${git.version})`, true);
  return true;
}

function checkPorts() {
  printInfo('Checking port availability...');
  const ports = [3000, 3001, 5432];
  const netstat = require('net').createServer();
  
  for (const port of ports) {
    try {
      netstat.listen(port, () => {
        netstat.close();
        printStatus(`Port ${port} is available`, true);
      });
    } catch (error) {
      printError(`Port ${port} is already in use`);
      console.log(`Please free up port ${port} or change the configuration`);
      return false;
    }
  }
  
  return true;
}

function checkEnvironmentFile() {
  printInfo('Checking environment configuration...');
  
  if (!fs.existsSync('.env')) {
    if (fs.existsSync('env.example')) {
      printInfo('Creating .env file from template...');
      fs.copyFileSync('env.example', '.env');
      printStatus('Environment file created', true);
    } else {
      printError('No environment template found');
      return false;
    }
  } else {
    printStatus('Environment file exists', true);
  }
  
  return true;
}

function checkSystemResources() {
  printInfo('Checking system resources...');
  
  const totalMem = require('os').totalmem();
  const freeMem = require('os').freemem();
  const usedMem = totalMem - freeMem;
  const memUsagePercent = (usedMem / totalMem) * 100;
  
  const memGB = Math.round(totalMem / (1024 * 1024 * 1024));
  
  if (memGB < 4) {
    printWarning(`System has ${memGB}GB RAM. 4GB+ recommended for optimal performance`);
  } else {
    printStatus(`System has ${memGB}GB RAM`, true);
  }
  
  if (memUsagePercent > 90) {
    printWarning(`High memory usage: ${Math.round(memUsagePercent)}%`);
    console.log('Consider closing other applications');
  } else {
    printStatus(`Memory usage: ${Math.round(memUsagePercent)}%`, true);
  }
  
  return true;
}

function main() {
  console.log(colorize('🚀 Shodh-a-Code Requirements Checker', 'bright'));
  console.log('==========================================\n');
  
  const checks = [
    { name: 'Docker', fn: checkDocker },
    { name: 'Docker Compose', fn: checkDockerCompose },
    { name: 'Node.js', fn: checkNode },
    { name: 'npm', fn: checkNpm },
    { name: 'Git', fn: checkGit },
    { name: 'Ports', fn: checkPorts },
    { name: 'Environment', fn: checkEnvironmentFile },
    { name: 'System Resources', fn: checkSystemResources }
  ];
  
  let allPassed = true;
  
  for (const check of checks) {
    try {
      const result = check.fn();
      if (!result) {
        allPassed = false;
      }
    } catch (error) {
      printError(`Error checking ${check.name}: ${error.message}`);
      allPassed = false;
    }
    console.log('');
  }
  
  console.log('==========================================');
  
  if (allPassed) {
    printStatus('All requirements met! You can proceed with setup.', true);
    console.log('\n📱 Next steps:');
    console.log('   Windows: Run setup-windows.bat');
    console.log('   Unix/Linux/macOS: Run ./setup-unix.sh');
    console.log('   Local development: Run setup-local.bat or ./setup-local.sh');
  } else {
    printError('Some requirements are not met. Please fix the issues above.');
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  checkDocker,
  checkDockerCompose,
  checkNode,
  checkNpm,
  checkGit,
  checkPorts,
  checkEnvironmentFile,
  checkSystemResources
};
