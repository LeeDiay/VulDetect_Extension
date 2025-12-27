import fetch from 'node-fetch';

export interface ScanRequest {
    code: string;
    scan_type: 'sql_injection' | 'path_traversal' | 'command_injection' | 'all';
}

export interface ScanResponse {
    status: string;
    vulnerability: string;
    confidence: number;
    detail: string;
    _raw?: {
        label: 'SAFE' | 'VULNERABLE';
        prediction: number;
        probabilities: {
            safe: number;
            vulnerable: number;
        };
        model_type: string;
        inference_time_ms: number;
        threshold_used: number;
        [key: string]: any;
    };
}

// Server response format
interface ServerResponse {
    status: string;
    vulnerability: string;
    confidence: number;
    detail: string;
    _raw?: {
        prediction: number;
        label: 'SAFE' | 'VULNERABLE';
        probabilities: {
            safe: number;
            vulnerable: number;
        };
        threshold_used: number;
        model_type: string;
        code_length: number;
        dfg_edges: number;
        dfg_nodes: number;
        inference_time_ms: number;
        [key: string]: any;
    };
}

const API_URL = 'http://127.0.0.1:5000/predict';

/**
 * Gọi API để quét lỗ hổng
 */
export async function scanVulnerability(request: ScanRequest): Promise<ScanResponse> {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(request),
            timeout: 100000, // 100 giây timeout
        });

        if (!response.ok) {
            const errorData = await response.json() as ServerResponse;
            throw new Error(errorData.detail || `API returned status ${response.status}`);
        }

        const data = await response.json() as ServerResponse;
        
        // Server now returns the correct format directly
        return {
            status: data.status,
            vulnerability: data.vulnerability,
            confidence: data.confidence,
            detail: data.detail,
            _raw: data._raw
        };
    } catch (error) {
        if (error instanceof Error) {
            throw new Error(`Failed to connect to VulDetect API: ${error.message}`);
        }
        throw new Error('Failed to connect to VulDetect API: Unknown error');
    }
}

/**
 * Kiểm tra xem API có sẵn sàng không
 */
export async function checkApiAvailability(): Promise<boolean> {
    try {
        const response = await fetch('http://127.0.0.1:5000/health', {
            method: 'GET',
            timeout: 5000,
        });
        return response.ok;
    } catch (error) {
        return false;
    }
}
