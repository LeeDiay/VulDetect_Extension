import * as vscode from 'vscode';
import { registerMenuHandlers } from './menuHandlers';

export function activate(context: vscode.ExtensionContext) {
    console.log('VulDetect extension is now active!');

    // Đăng ký tất cả các command handlers
    registerMenuHandlers(context);

    vscode.window.showInformationMessage('VulDetect extension activated successfully!');
}

export function deactivate() {
    console.log('VulDetect extension is now deactivated!');
}
