# VulDetect - Vulnerability Detection Extension for VS Code

**VulDetect** is a powerful Visual Studio Code extension that helps developers identify common security vulnerabilities in their code using advanced AI models powered by GraphCodeBERT.

## Features

- 🔍 **Multiple Vulnerability Detection**
  - SQL Injection
  - Path Traversal
  - Command Injection
  
- 🚀 **AI-Powered Analysis** - Uses GraphCodeBERT deep learning models for accurate vulnerability detection

- 📊 **Detailed Reports** - Get comprehensive scan results with confidence scores and detailed explanations

- ⚡ **Real-time Scanning** - Scan selected code snippets instantly from the context menu

- 🎯 **Scan All** - Run all vulnerability checks at once for comprehensive security analysis

- 🌐 **Web GUI** - Access a web interface for additional features and batch scanning

## Installation

1. Install the extension from VS Code Marketplace
2. Make sure you have the VulDetect API server running locally on `http://127.0.0.1:5000`
3. Start using VulDetect by selecting code and right-clicking

## Requirements

- **VS Code** version 1.75.0 or higher
- **VulDetect API Server** running on `http://127.0.0.1:5000`
- **Java/C/C++** code for vulnerability scanning

## Usage

### Quick Start

1. **Select Code**: Highlight the code snippet you want to scan
2. **Right-click**: Open the context menu
3. **Choose VulDetect**: Select from the vulnerability check options
4. **View Results**: See the scan results in a notification or detailed report

### Available Commands

Access commands via Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`):

- `VulDetect: Check for SQL Injection` - Scan for SQL injection vulnerabilities
- `VulDetect: Check for Path Traversal` - Detect path traversal issues
- `VulDetect: Check for Command Injection` - Find command injection risks
- `VulDetect: Check for Buffer Overflow` - Identify buffer overflow vulnerabilities
- `VulDetect: Scan All` - Run all vulnerability checks at once
- `VulDetect: Open Web GUI` - Open the web interface

### Context Menu

1. Select code in the editor
2. Right-click to open context menu
3. Navigate to **VulDetect** submenu
4. Choose your desired scan type

## Scan Results

### Result Indicators

- ✅ **SAFE** (Green) - No significant vulnerabilities detected
- 🚨 **VULNERABLE** (Red) - Security vulnerability found
- ⚠️ **UNKNOWN** (Yellow) - Unable to determine security status

### Confidence Levels

Each scan provides a confidence score (0-100%) indicating how certain the model is about the result.

### Detailed Report

Click "View Details" in the notification to see:
- Security status (SAFE/VULNERABLE)
- Vulnerability type
- Confidence level
- Model type used
- Inference time
- Detailed explanation
- Individual scan results (for "Scan All")

## Scan All Feature

When using "Scan All", the extension runs your code through all 4 vulnerability detection models:

1. **SQL Injection** detector
2. **Path Traversal** detector  
3. **Command Injection** detector
4. **Buffer Overflow** detector

The detailed report shows:
- Overall security status
- Number of vulnerabilities found
- Individual results for each scan type
- Confidence scores for each vulnerability type
- Primary vulnerability (if any found)

## API Server Setup

VulDetect requires a local API server to perform vulnerability scanning.

### Server Requirements

- Python 3.8+
- PyTorch
- Transformers (Hugging Face)
- Flask
- Required model files

### Starting the Server

```bash
cd path/to/server
python model_server.py --preload
```

The server will:
- Load all 4 vulnerability detection models
- Start on `http://127.0.0.1:5000`
- Provide API endpoints for scanning

### Server Endpoints

- `GET /health` - Check server status
- `POST /predict` - Scan code for vulnerabilities
- `POST /load` - Load specific model
- `GET /` - Web GUI interface

## Extension Settings

Currently, VulDetect uses default settings:
- API URL: `http://127.0.0.1:5000/predict`
- Timeout: 30 seconds

Future versions will include configurable settings.

## Known Issues

- Requires local API server to be running
- Currently supports Java/C/C++ code analysis
- Large code snippets may take longer to process due to CPG generation

## Troubleshooting

### "Failed to connect to VulDetect API"

**Solution**: Make sure the API server is running on `http://127.0.0.1:5000`

```bash
# Check if server is running
curl http://127.0.0.1:5000/health

# Start the server if not running
python model_server.py --preload
```

### "No active editor found"

**Solution**: Open a file in VS Code before running VulDetect commands

### "Please select some code first"

**Solution**: Highlight the code you want to scan before using VulDetect

### Scan takes too long

**Possible causes**:
- Large code snippet (CPG generation time)
- Server is processing other requests
- First scan loads models (subsequent scans are faster)

## Release Notes

### 1.0.1

- Added support for 4 vulnerability types
- Implemented "Scan All" feature
- Enhanced detailed report with individual scan results
- Improved error handling and user feedback
- Added modal dialogs for better result visibility

### 1.0.0

- Initial release
- SQL Injection detection
- Basic vulnerability scanning
- API integration

## Contributing

We welcome contributions! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## Support

For issues and feature requests, please visit:
- GitHub Issues: [Your Repository URL]
- Email: [Your Email]

## License

This extension is licensed under the MIT License. See LICENSE file for details.

## Acknowledgments

- Built with [GraphCodeBERT](https://github.com/microsoft/CodeBERT) for code understanding
- Powered by PyTorch and Transformers
- Uses Joern for Code Property Graph generation

## Privacy

VulDetect processes code locally through your API server. No code is sent to external services.

---

**Happy Coding! Stay Secure with VulDetect! 🔒**
