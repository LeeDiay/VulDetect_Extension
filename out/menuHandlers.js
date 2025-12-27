"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerMenuHandlers = registerMenuHandlers;
const vscode = __importStar(require("vscode"));
const api_1 = require("./api");
const utils_1 = require("./utils");
/**
 * Đăng ký tất cả các menu handlers
 */
function registerMenuHandlers(context) {
    // Check for SQL Injection
    const sqlInjectionCommand = vscode.commands.registerCommand('vuldetect.checkSqlInjection', () => handleVulnerabilityScan('sql_injection'));
    // Check for Path Traversal
    const pathTraversalCommand = vscode.commands.registerCommand('vuldetect.checkPathTraversal', () => handleVulnerabilityScan('path_traversal'));
    // Check for Command Injection
    const commandInjectionCommand = vscode.commands.registerCommand('vuldetect.checkCommandInjection', () => handleVulnerabilityScan('command_injection'));
    // Scan All
    const scanAllCommand = vscode.commands.registerCommand('vuldetect.scanAll', () => handleVulnerabilityScan('all'));
    // Open Web GUI
    const openWebGuiCommand = vscode.commands.registerCommand('vuldetect.openWebGui', handleOpenWebGui);
    // Thêm tất cả commands vào context
    context.subscriptions.push(sqlInjectionCommand, pathTraversalCommand, commandInjectionCommand, scanAllCommand, openWebGuiCommand);
}
/**
 * Xử lý quét lỗ hổng
 */
async function handleVulnerabilityScan(scanType) {
    try {
        // Lấy code được chọn
        const selectedCode = (0, utils_1.getSelectedCode)();
        if (!selectedCode) {
            return;
        }
        // Kiểm tra API availability
        const isApiAvailable = await (0, api_1.checkApiAvailability)();
        if (!isApiAvailable) {
            vscode.window.showErrorMessage('❌ Cannot connect to VulDetect API at http://127.0.0.1:5000/\n' +
                'Please ensure the backend server is running.');
            return;
        }
        // Gọi API với progress indicator
        const result = await (0, utils_1.withProgress)(`Scanning for ${(0, utils_1.formatScanType)(scanType)}...`, async () => {
            return await (0, api_1.scanVulnerability)({
                code: selectedCode,
                scan_type: scanType,
            });
        });
        // Hiển thị kết quả
        (0, utils_1.displayScanResult)(result);
    }
    catch (error) {
        if (error instanceof Error) {
            vscode.window.showErrorMessage(`❌ Scan failed: ${error.message}`);
        }
        else {
            vscode.window.showErrorMessage('❌ Scan failed: Unknown error occurred');
        }
        console.error('Scan error:', error);
    }
}
/**
 * Xử lý mở Web GUI
 */
async function handleOpenWebGui() {
    try {
        const url = vscode.Uri.parse('http://127.0.0.1:5000/');
        // Kiểm tra API availability trước
        const isApiAvailable = await (0, api_1.checkApiAvailability)();
        if (!isApiAvailable) {
            const openAnyway = await vscode.window.showWarningMessage('⚠️ VulDetect backend server may not be running.\nDo you want to open the URL anyway?', 'Yes', 'No');
            if (openAnyway !== 'Yes') {
                return;
            }
        }
        // Mở URL trong browser
        await vscode.env.openExternal(url);
        vscode.window.showInformationMessage('🌐 Opening VulDetect Web GUI...');
    }
    catch (error) {
        if (error instanceof Error) {
            vscode.window.showErrorMessage(`❌ Failed to open Web GUI: ${error.message}`);
        }
        else {
            vscode.window.showErrorMessage('❌ Failed to open Web GUI: Unknown error');
        }
        console.error('Open Web GUI error:', error);
    }
}
//# sourceMappingURL=menuHandlers.js.map