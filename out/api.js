"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.scanVulnerability = scanVulnerability;
exports.checkApiAvailability = checkApiAvailability;
const node_fetch_1 = __importDefault(require("node-fetch"));
const API_URL = 'http://127.0.0.1:5000/predict';
/**
 * Gọi API để quét lỗ hổng
 */
async function scanVulnerability(request) {
    try {
        const response = await (0, node_fetch_1.default)(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(request),
            timeout: 100000, // 100 giây timeout
        });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || `API returned status ${response.status}`);
        }
        const data = await response.json();
        // Server now returns the correct format directly
        return {
            status: data.status,
            vulnerability: data.vulnerability,
            confidence: data.confidence,
            detail: data.detail,
            _raw: data._raw
        };
    }
    catch (error) {
        if (error instanceof Error) {
            throw new Error(`Failed to connect to VulDetect API: ${error.message}`);
        }
        throw new Error('Failed to connect to VulDetect API: Unknown error');
    }
}
/**
 * Kiểm tra xem API có sẵn sàng không
 */
async function checkApiAvailability() {
    try {
        const response = await (0, node_fetch_1.default)('http://127.0.0.1:5000/health', {
            method: 'GET',
            timeout: 5000,
        });
        return response.ok;
    }
    catch (error) {
        return false;
    }
}
//# sourceMappingURL=api.js.map