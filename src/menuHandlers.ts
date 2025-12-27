import * as vscode from 'vscode';
import { scanVulnerability, checkApiAvailability } from './api';
import { getSelectedCode, displayScanResult, withProgress, formatScanType } from './utils';

/**
 * Đăng ký tất cả các menu handlers
 */
export function registerMenuHandlers(context: vscode.ExtensionContext): void {
    // Check for SQL Injection
    const sqlInjectionCommand = vscode.commands.registerCommand(
        'vuldetect.checkSqlInjection',
        () => handleVulnerabilityScan('sql_injection')
    );

    // Check for Path Traversal
    const pathTraversalCommand = vscode.commands.registerCommand(
        'vuldetect.checkPathTraversal',
        () => handleVulnerabilityScan('path_traversal')
    );

    // Check for Command Injection
    const commandInjectionCommand = vscode.commands.registerCommand(
        'vuldetect.checkCommandInjection',
        () => handleVulnerabilityScan('command_injection')
    );

    // Scan All
    const scanAllCommand = vscode.commands.registerCommand(
        'vuldetect.scanAll',
        () => handleVulnerabilityScan('all')
    );

    // Open Web GUI
    const openWebGuiCommand = vscode.commands.registerCommand(
        'vuldetect.openWebGui',
        handleOpenWebGui
    );

    // Thêm tất cả commands vào context
    context.subscriptions.push(
        sqlInjectionCommand,
        pathTraversalCommand,
        commandInjectionCommand,
        scanAllCommand,
        openWebGuiCommand
    );
}

/**
 * Xử lý quét lỗ hổng
 */
async function handleVulnerabilityScan(
    scanType: 'sql_injection' | 'path_traversal' | 'command_injection' | 'all'
): Promise<void> {
    try {
        // Lấy code được chọn
        const selectedCode = getSelectedCode();
        if (!selectedCode) {
            return;
        }

        // Kiểm tra API availability
        const isApiAvailable = await checkApiAvailability();
        if (!isApiAvailable) {
            vscode.window.showErrorMessage(
                '❌ Cannot connect to VulDetect API at http://127.0.0.1:5000/\n' +
                'Please ensure the backend server is running.'
            );
            return;
        }

        // Gọi API với progress indicator
        const result = await withProgress(
            `Scanning for ${formatScanType(scanType)}...`,
            async () => {
                return await scanVulnerability({
                    code: selectedCode,
                    scan_type: scanType,
                });
            }
        );

        // Hiển thị kết quả
        displayScanResult(result);

    } catch (error) {
        if (error instanceof Error) {
            vscode.window.showErrorMessage(
                `❌ Scan failed: ${error.message}`
            );
        } else {
            vscode.window.showErrorMessage(
                '❌ Scan failed: Unknown error occurred'
            );
        }
        console.error('Scan error:', error);
    }
}

/**
 * Xử lý mở Web GUI
 */
async function handleOpenWebGui(): Promise<void> {
    try {
        const url = vscode.Uri.parse('http://127.0.0.1:5000/');
        
        // Kiểm tra API availability trước
        const isApiAvailable = await checkApiAvailability();
        if (!isApiAvailable) {
            const openAnyway = await vscode.window.showWarningMessage(
                '⚠️ VulDetect backend server may not be running.\nDo you want to open the URL anyway?',
                'Yes',
                'No'
            );
            
            if (openAnyway !== 'Yes') {
                return;
            }
        }

        // Mở URL trong browser
        await vscode.env.openExternal(url);
        vscode.window.showInformationMessage('🌐 Opening VulDetect Web GUI...');
        
    } catch (error) {
        if (error instanceof Error) {
            vscode.window.showErrorMessage(
                `❌ Failed to open Web GUI: ${error.message}`
            );
        } else {
            vscode.window.showErrorMessage(
                '❌ Failed to open Web GUI: Unknown error'
            );
        }
        console.error('Open Web GUI error:', error);
    }
}
