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
exports.getSelectedCode = getSelectedCode;
exports.displayScanResult = displayScanResult;
exports.withProgress = withProgress;
exports.formatScanType = formatScanType;
const vscode = __importStar(require("vscode"));
/**
 * Lấy đoạn code được chọn từ editor
 */
function getSelectedCode() {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        vscode.window.showWarningMessage('No active editor found!');
        return undefined;
    }
    const selection = editor.selection;
    if (selection.isEmpty) {
        vscode.window.showWarningMessage('Please select some code first!');
        return undefined;
    }
    const selectedText = editor.document.getText(selection);
    return selectedText;
}
/**
 * Hiển thị kết quả quét dựa trên label từ API
 */
function displayScanResult(result) {
    // Kiểm tra label từ _raw response
    // Với scan "all", label nằm trong _raw.label
    const label = result._raw?.label || (result.confidence >= 0.5 ? 'VULNERABLE' : 'SAFE');
    if (label === 'VULNERABLE') {
        // Phát hiện lỗ hổng - Màu đỏ
        vscode.window.showErrorMessage(`🚨 VULNERABLE CODE DETECTED!`, { modal: true, detail: `Vulnerability: ${result.vulnerability}\nConfidence: ${(result.confidence * 100).toFixed(2)}%\nDetail: ${result.detail}` }, 'View Details').then(selection => {
            if (selection === 'View Details') {
                showDetailedReport(result);
            }
        });
    }
    else if (label === 'SAFE') {
        // An toàn - Màu xanh
        vscode.window.showInformationMessage(`✅ SAFE: No vulnerability detected`, { modal: true, detail: `Vulnerability: ${result.vulnerability}\nConfidence: ${(result.confidence * 100).toFixed(2)}%\nDetail: ${result.detail}` }, 'View Details').then(selection => {
            if (selection === 'View Details') {
                showDetailedReport(result);
            }
        });
    }
    else {
        // Trường hợp không xác định - Màu vàng
        vscode.window.showWarningMessage(`⚠️ UNKNOWN: Unable to determine security status`, { modal: true, detail: `Vulnerability: ${result.vulnerability}\nConfidence: ${(result.confidence * 100).toFixed(2)}%\nDetail: ${result.detail}` }, 'View Details').then(selection => {
            if (selection === 'View Details') {
                showDetailedReport(result);
            }
        });
    }
}
/**
 * Hiển thị báo cáo chi tiết trong output channel
 */
function showDetailedReport(result) {
    const outputChannel = vscode.window.createOutputChannel('VulDetect Report');
    outputChannel.clear();
    outputChannel.appendLine('='.repeat(60));
    outputChannel.appendLine('VulDetect - Vulnerability Scan Report');
    outputChannel.appendLine('='.repeat(60));
    outputChannel.appendLine('');
    const label = result._raw?.label || 'UNKNOWN';
    outputChannel.appendLine(`Security Status: ${label}`);
    outputChannel.appendLine(`Vulnerability Type: ${result.vulnerability}`);
    outputChannel.appendLine(`Confidence Level: ${(result.confidence * 100).toFixed(2)}%`);
    if (result._raw) {
        // Check if this is an "all" scan result
        if (result._raw.all_results && Array.isArray(result._raw.all_results)) {
            outputChannel.appendLine(`\nScan Mode: All Vulnerabilities`);
            outputChannel.appendLine(`Total Scans: ${result._raw.all_results.length}`);
            outputChannel.appendLine(`Vulnerable Count: ${result._raw.vulnerable_count || 0}`);
            if (result._raw.cpg_time_ms) {
                outputChannel.appendLine(`CPG Generation Time: ${result._raw.cpg_time_ms}ms`);
            }
            if (result._raw.inference_time_ms) {
                outputChannel.appendLine(`Inference Time: ${result._raw.inference_time_ms}ms`);
            }
            if (result._raw.total_time_ms) {
                outputChannel.appendLine(`Total Time: ${result._raw.total_time_ms}ms`);
            }
            // Show individual scan results
            outputChannel.appendLine('\nIndividual Scan Results:');
            outputChannel.appendLine('-'.repeat(60));
            result._raw.all_results.forEach((scan, index) => {
                const scanTypeMap = {
                    'sql_injection': 'SQL Injection',
                    'path_traversal': 'Path Traversal',
                    'command_injection': 'Command Injection'
                };
                const scanName = scanTypeMap[scan.scan_type] || scan.scan_type;
                const icon = scan.label === 'VULNERABLE' ? '🚨' : '✅';
                outputChannel.appendLine(`\n${index + 1}. ${icon} ${scanName}`);
                outputChannel.appendLine(`   Status: ${scan.label}`);
                outputChannel.appendLine(`   Confidence: ${(scan.confidence * 100).toFixed(2)}%`);
                outputChannel.appendLine(`   Safe Probability: ${(scan.probabilities.safe * 100).toFixed(2)}%`);
                outputChannel.appendLine(`   Vulnerable Probability: ${(scan.probabilities.vulnerable * 100).toFixed(2)}%`);
            });
            if (result._raw.primary_vulnerability) {
                outputChannel.appendLine('\n' + '-'.repeat(60));
                outputChannel.appendLine(`Primary Vulnerability: ${result._raw.primary_vulnerability}`);
            }
        }
        else {
            // Single scan result
            outputChannel.appendLine(`Prediction: ${result._raw.prediction}`);
            outputChannel.appendLine(`Model Type: ${result._raw.model_type}`);
            if (result._raw.probabilities) {
                outputChannel.appendLine(`Safe Probability: ${(result._raw.probabilities.safe * 100).toFixed(2)}%`);
                outputChannel.appendLine(`Vulnerable Probability: ${(result._raw.probabilities.vulnerable * 100).toFixed(2)}%`);
            }
            if (result._raw.inference_time_ms) {
                outputChannel.appendLine(`Inference Time: ${result._raw.inference_time_ms}ms`);
            }
            if (result._raw.cpg_time_ms) {
                outputChannel.appendLine(`CPG Generation Time: ${result._raw.cpg_time_ms}ms`);
            }
        }
    }
    outputChannel.appendLine('');
    outputChannel.appendLine('Details:');
    outputChannel.appendLine(result.detail);
    outputChannel.appendLine('');
    outputChannel.appendLine('='.repeat(60));
    outputChannel.show();
}
/**
 * Hiển thị loading indicator
 */
async function withProgress(title, task) {
    return vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification,
        title: title,
        cancellable: false,
    }, async () => {
        return await task();
    });
}
/**
 * Format scan type để hiển thị
 */
function formatScanType(scanType) {
    const mapping = {
        'sql_injection': 'SQL Injection',
        'path_traversal': 'Path Traversal',
        'command_injection': 'Command Injection',
        'all': 'All Vulnerabilities'
    };
    return mapping[scanType] || scanType;
}
//# sourceMappingURL=utils.js.map