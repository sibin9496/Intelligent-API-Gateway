import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Book, Download, FileText, Check } from 'react-feather';

const OpenApiSpec = () => {
  const navigate = useNavigate();

  const handleDownload = (format) => {
    let content, filename, type;

    if (format === 'json') {
      content = JSON.stringify({
        openapi: "3.0.0",
        info: {
          title: "API Gateway Demo",
          version: "1.0.0",
          description: "Interactive documentation test."
        },
        paths: {
          "/api/status": {
            get: {
              summary: "Health Check",
              responses: {
                "200": { description: "Returns gateway status" }
              }
            }
          }
        }
      }, null, 2);
      filename = "openapi-spec.json";
      type = "application/json";
    } else {
      content = `openapi: 3.0.0
info:
  title: API Gateway Demo
  version: 1.0.0
  description: Interactive documentation test.
paths:
  /api/status:
    get:
      summary: Health Check
      responses:
        "200":
          description: Returns gateway status
`;
      filename = "openapi-spec.yaml";
      type = "text/yaml";
    }

    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-light-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/api-documentation')}
          className="flex items-center gap-2 text-text-secondary hover:text-primary transition mb-8 font-medium"
        >
          <ArrowLeft size={18} /> Back to API Docs
        </button>

        <div className="bg-white rounded-2xl shadow-sm border border-light-200 overflow-hidden">
          <div className="bg-gradient-to-r from-primary to-[#06b6d4] p-8 text-white">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <Book size={32} />
              </div>
              <div>
                <h1 className="text-3xl font-bold">OpenAPI Specifications</h1>
                <p className="text-white/90 mt-2">Download Swagger / OpenAPI 3.0 files for easy integration.</p>
              </div>
            </div>
          </div>

          <div className="p-8">
            <p className="text-text-secondary text-lg mb-8 leading-relaxed">
              Use our OpenAPI specifications to automatically generate client libraries, configure API testing tools, or import directly into Postman.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
              <div className="border border-light-200 rounded-xl p-6 hover:border-primary/50 hover:shadow-lg transition group">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition">
                  <FileText size={24} />
                </div>
                <h3 className="text-xl font-bold text-text-primary mb-2">JSON Format</h3>
                <p className="text-text-secondary mb-6 text-sm">Best for automated tooling and script generation.</p>
                <button 
                  onClick={() => handleDownload('json')}
                  className="w-full py-2.5 bg-light-100 hover:bg-primary hover:text-white text-text-primary font-medium rounded-lg transition flex items-center justify-center gap-2"
                >
                  <Download size={18} /> Download JSON
                </button>
              </div>

              <div className="border border-light-200 rounded-xl p-6 hover:border-secondary/50 hover:shadow-lg transition group">
                <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center text-secondary mb-4 group-hover:scale-110 transition">
                  <FileText size={24} />
                </div>
                <h3 className="text-xl font-bold text-text-primary mb-2">YAML Format</h3>
                <p className="text-text-secondary mb-6 text-sm">Best for human readability and manual editing.</p>
                <button 
                  onClick={() => handleDownload('yaml')}
                  className="w-full py-2.5 bg-light-100 hover:bg-secondary hover:text-white text-text-primary font-medium rounded-lg transition flex items-center justify-center gap-2"
                >
                  <Download size={18} /> Download YAML
                </button>
              </div>
            </div>

            <div className="bg-light-50 rounded-xl p-6 border border-light-200">
              <h3 className="text-lg font-bold text-text-primary mb-4">Supported Tools</h3>
              <ul className="space-y-3">
                {['Postman', 'Swagger UI', 'Insomnia', 'Stoplight'].map(tool => (
                  <li key={tool} className="flex items-center gap-3 text-text-secondary">
                    <div className="w-6 h-6 rounded-full bg-success/20 text-success flex items-center justify-center flex-shrink-0">
                      <Check size={14} />
                    </div>
                    {tool} Native Import Supported
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OpenApiSpec;
