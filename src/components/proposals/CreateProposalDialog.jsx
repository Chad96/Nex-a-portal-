
import React, { useState, useEffect, useRef } from "react";
import { Proposal } from "@/api/entities";
import { Client } from "@/api/entities";
import { InvokeLLM, UploadFile, ExtractDataFromUploadedFile } from "@/api/integrations";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, Upload, Loader2, UserPlus, List, FileText } from "lucide-react";

const projectTypes = [
  { key: "integrations", name: "System Integrations" },
  { key: "automations", name: "Business Automations" },
  { key: "automations+integrations", name: "Automations + Integrations" },
  { key: "apps", name: "Custom Applications" },
  { key: "websites", name: "Website Development" }
];

export default function CreateProposalDialog({ onClose, onProposalCreated }) {
  const [formData, setFormData] = useState({
    title: "",
    client_id: "",
    client_name: "",
    client_email: "",
    client_company: "",
    project_type: "",
    description: "",
    total_fee: "",
    timeline: "",
    scope_of_work: ""
  });
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [clients, setClients] = useState([]);
  const [isNewClient, setIsNewClient] = useState(false);
  const [aiDocProcessing, setAiDocProcessing] = useState(false);
  const [documentFile, setDocumentFile] = useState(null);
  const fileInputRef = useRef(null);
  // New state for pasted text workflow
  const [pastedText, setPastedText] = useState("");
  const [aiParsingText, setAiParsingText] = useState(false);

  const fetchClients = async () => {
    try {
      const clientUsers = await Client.list("-created_date");
      setClients(clientUsers);
    } catch (error) {
      console.error("Failed to fetch clients:", error);
      // Optionally, display an error message to the user
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const handleClientSelect = (clientId) => {
    const client = clients.find(c => c.id === clientId);
    if (client) {
      setFormData(prev => ({
        ...prev,
        client_id: client.id,
        client_name: client.name,
        client_email: client.email,
        client_company: client.company || "",
      }));
    }
  };

  const toggleNewClient = () => {
    const switchingToNew = !isNewClient;
    setIsNewClient(switchingToNew);
    // Clear client fields when toggling
    setFormData(prev => ({
        ...prev,
        client_id: "",
        client_name: "",
        client_email: "",
        client_company: "",
    }));
  };

  const processParsedData = (data) => {
    // Attempt to match client
    let matchedClientId = "";
    let matchedClientName = "";
    let matchedClientEmail = "";
    let matchedClientCompany = "";

    if (data.client_email) {
      const matchedClient = clients.find(c => c.email.toLowerCase() === data.client_email.toLowerCase());
      if (matchedClient) {
        matchedClientId = matchedClient.id;
        matchedClientName = matchedClient.name;
        matchedClientEmail = matchedClient.email;
        matchedClientCompany = matchedClient.company || "";
        setIsNewClient(false); // If client found, switch to existing client mode
      } else {
        // If email found but no matching client, populate email and name for new client creation
        matchedClientName = data.client_name || ""; // Use AI extracted client_name if available
        matchedClientEmail = data.client_email;
        setIsNewClient(true); // If no client found but email exists, suggest new client mode
      }
    } else {
      // If no client email extracted, default to existing client mode (or stay in new client mode if previously selected)
      // This ensures if a user switches to "Add New Client" manually, it doesn't revert just because AI didn't find an email.
      if (!isNewClient) { // Only change if not already in new client mode
        setIsNewClient(false); 
      }
    }
    
    setFormData(prev => ({
      ...prev,
      title: data.title || data.project_title || prev.title, // Support different AI schemas
      project_type: data.project_type || prev.project_type,
      description: data.description || prev.description,
      scope_of_work: data.scope_of_work || prev.scope_of_work,
      total_fee: data.total_fee ? data.total_fee.toString() : prev.total_fee,
      timeline: data.timeline || prev.timeline,
      client_id: matchedClientId || prev.client_id,
      client_name: matchedClientName || prev.client_name,
      client_email: matchedClientEmail || prev.client_email,
      client_company: matchedClientCompany || prev.client_company,
    }));
  };

  const handleDocumentUpload = async (file) => {
    setDocumentFile(file);
    setAiDocProcessing(true);
    
    try {
      const { file_url } = await UploadFile({ file });
      
      const extractResult = await ExtractDataFromUploadedFile({
        file_url,
        json_schema: {
          type: "object",
          properties: {
            project_title: { type: "string" },
            client_email: { type: "string" },
            project_type: { type: "string", enum: projectTypes.map(p => p.key) },
            description: { type: "string" },
            scope_of_work: { type: "string" },
            total_fee: { type: "number" },
            timeline: { type: "string" },
          }
        }
      });

      if (extractResult.status === "success" && extractResult.output) {
        processParsedData(extractResult.output);
      }
    } catch (error) {
      console.error("Error processing document:", error);
      alert("AI processing failed. Please fill the form manually.");
    }
    
    setAiDocProcessing(false);
  };
  
  const handleParseText = async () => {
    if (!pastedText.trim()) {
      alert("Please paste the proposal text into the text area first.");
      return;
    }
    setAiParsingText(true);
    try {
      const parsedData = await InvokeLLM({
        prompt: `You are a data extraction tool. Read the following text and extract the specified information into a JSON object. Do not invent, infer, or modify any data. If a piece of information is not present, leave the corresponding field in the JSON null. If multiple matches are found for a string field, return the most prominent one. For project_type, use one of the following exact keys: ${projectTypes.map(p => p.key).join(', ')}. If none match, return null. Here is the text to parse: \n\n---START TEXT---\n${pastedText}\n---END TEXT---`,
        response_json_schema: {
          type: "object",
          properties: {
            title: { type: "string", description: "The main title of the project." },
            client_name: { type: "string", description: "The full name of the client contact." },
            client_email: { type: "string", description: "The email address of the client." },
            project_type: { type: "string", enum: projectTypes.map(p => p.key), description: "The type of project. Must be one of the provided enum values." },
            description: { type: "string", description: "A summary or high-level description of the project." },
            scope_of_work: { type: "string", description: "The detailed scope of work, including all deliverables and phases." },
            total_fee: { type: "number", description: "The total numerical fee for the project." },
            timeline: { type: "string", description: "The estimated project timeline (e.g., '8-12 weeks')." },
          }
        }
      });
      
      if (parsedData) {
        processParsedData(parsedData);
      }

    } catch(error) {
      console.error("Error parsing text with AI:", error);
      alert("AI text parsing failed. Please check the text and try again, or fill the form manually.");
    }
    setAiParsingText(false);
  };


  const handleAIGenerate = async () => {
    if (!formData.project_type || !formData.description) {
      alert("Please select project type and provide description first");
      return;
    }

    setAiLoading(true);
    try {
      const result = await InvokeLLM({
        prompt: `Generate a detailed, professional scope of work for a ${formData.project_type} project. 
        
        Project description: ${formData.description}
        
        Create a comprehensive scope that includes:
        - Project overview
        - Key deliverables
        - Technical requirements
        - Implementation phases
        - Success criteria
        
        Make it professional and detailed for a tech systems integration company.`,
        response_json_schema: {
          type: "object",
          properties: {
            scope_of_work: { type: "string" },
            suggested_timeline: { type: "string" }
          }
        }
      });

      setFormData(prev => ({
        ...prev,
        scope_of_work: result.scope_of_work,
        timeline: result.suggested_timeline
      }));
    } catch (error) {
      console.error("Error generating AI content:", error);
    }
    setAiLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let submissionData = { ...formData };
      let finalClientId = formData.client_id;

      if (isNewClient) {
        if (!formData.client_name || !formData.client_email) {
          alert("Client Name and Email are required for a new client.");
          setLoading(false);
          return;
        }
        const newClient = await Client.create({
          name: formData.client_name,
          email: formData.client_email,
          company: formData.client_company,
        });
        finalClientId = newClient.id;
        // Refresh client list so new client appears in dropdown for next time
        await fetchClients(); 
      } else if (!finalClientId) {
          alert("Please select an existing client or switch to 'Add New Client' to create one.");
          setLoading(false);
          return;
      }
      
      const validUntil = new Date();
      validUntil.setDate(validUntil.getDate() + 30);

      // Destructure client_company as it's not part of the Proposal entity
      const { client_company, ...proposalData } = submissionData;

      await Proposal.create({
        ...proposalData,
        client_id: finalClientId,
        total_fee: parseFloat(formData.total_fee) || 0,
        valid_until: validUntil.toISOString().split('T')[0]
      });

      onProposalCreated();
    } catch (error) {
      console.error("Error creating proposal:", error);
      alert("Failed to create proposal. " + (error.message || "Please try again."));
    }
    setLoading(false);
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Proposal</DialogTitle>
        </DialogHeader>

        {aiDocProcessing && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center gap-3 my-4">
            <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
            <span className="text-blue-800 font-medium">AI is processing your proposal document...</span>
          </div>
        )}
        {aiParsingText && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center gap-3 my-4">
            <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
            <span className="text-blue-800 font-medium">AI is parsing your pasted text...</span>
          </div>
        )}

        <div className="space-y-6">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <div className="space-y-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={aiDocProcessing || aiParsingText}
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload Document for AI-Fill
              </Button>
              <p className="text-sm text-gray-500">
                Upload a draft, email, or requirements document.
              </p>
              {documentFile && (
                <p className="text-sm font-medium text-green-600">
                  Uploaded: {documentFile.name}
                </p>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf,.doc,.docx,.txt"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) handleDocumentUpload(file);
              }}
              className="hidden"
            />
          </div>
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-gray-500">Or</span>
            </div>
          </div>
          
          <div className="space-y-3">
            <Label htmlFor="paste-area">Paste Text for AI-Fill</Label>
            <Textarea
              id="paste-area"
              placeholder="Paste your full proposal text here, and the AI will break it down and pre-fill the form for you."
              rows={6}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              className="bg-slate-50"
              disabled={aiDocProcessing || aiParsingText}
            />
            <Button 
              type="button"
              onClick={handleParseText}
              disabled={aiParsingText || aiDocProcessing || !pastedText.trim()}
              className="w-full"
            >
              {aiParsingText ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <FileText className="w-4 h-4 mr-2" />
              )}
              {aiParsingText ? "Parsing Text..." : "Parse Text with AI"}
            </Button>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4 pt-6 border-t">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title">Project Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter project title"
                required
              />
            </div>
            <div>
              <Label htmlFor="total_fee">Total Fee ($)</Label>
              <Input
                id="total_fee"
                type="number"
                min="0"
                value={formData.total_fee}
                onChange={(e) => setFormData({ ...formData, total_fee: e.target.value })}
                placeholder="0"
                required
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <Label htmlFor="client">Client</Label>
              <Button type="button" variant="link" onClick={toggleNewClient} className="h-auto p-0 text-sm">
                {isNewClient ? (
                  <>
                    <List className="w-3 h-3 mr-1" />
                    Select Existing Client
                  </>
                ) : (
                  <>
                    <UserPlus className="w-3 h-3 mr-1" />
                    Add New Client
                  </>
                )}
              </Button>
            </div>
            {!isNewClient ? (
              <Select value={formData.client_id} onValueChange={handleClientSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="Select an existing client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name} {client.company ? `(${client.company})` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <div className="p-4 border bg-slate-50 rounded-lg space-y-3">
                <p className="text-sm font-medium text-slate-700">New Client Details</p>
                <Input
                  placeholder="New Client Name"
                  value={formData.client_name}
                  onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                  required={isNewClient}
                />
                <Input
                  type="email"
                  placeholder="New Client Email"
                  value={formData.client_email}
                  onChange={(e) => setFormData({ ...formData, client_email: e.target.value })}
                  required={isNewClient}
                />
                <Input
                  placeholder="Company Name (Optional)"
                  value={formData.client_company}
                  onChange={(e) => setFormData({ ...formData, client_company: e.target.value })}
                />
              </div>
            )}
          </div>
          
          {!isNewClient && formData.client_id && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="client_name">Client Name</Label>
                <Input id="client_name" value={formData.client_name} readOnly className="bg-slate-100"/>
              </div>
              <div>
                <Label htmlFor="client_email">Client Email</Label>
                <Input id="client_email" type="email" value={formData.client_email} readOnly className="bg-slate-100"/>
              </div>
            </div>
          )}

          <div>
            <Label htmlFor="project_type">Project Type</Label>
            <Select value={formData.project_type} onValueChange={(value) => setFormData({ ...formData, project_type: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select project type" />
              </SelectTrigger>
              <SelectContent>
                {projectTypes.map((type) => (
                  <SelectItem key={type.key} value={type.key}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="description">Project Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief description of the project requirements"
              rows={3}
              required
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <Label htmlFor="scope_of_work">Scope of Work</Label>
              <Button
                type="button"
                variant="outline"
                onClick={handleAIGenerate}
                disabled={aiLoading || !formData.project_type || !formData.description || aiDocProcessing || aiParsingText}
                className="text-xs"
              >
                <Sparkles className="w-3 h-3 mr-1" />
                {aiLoading ? "Generating..." : "AI Generate"}
              </Button>
            </div>
            <Textarea
              id="scope_of_work"
              value={formData.scope_of_work || ""}
              onChange={(e) => setFormData({ ...formData, scope_of_work: e.target.value })}
              placeholder="Detailed scope of work will be generated here..."
              rows={8}
            />
          </div>

          <div>
            <Label htmlFor="timeline">Project Timeline</Label>
            <Input
              id="timeline"
              value={formData.timeline}
              onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
              placeholder="e.g., 8-12 weeks"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || aiDocProcessing || aiLoading || aiParsingText} className="bg-amber-500 hover:bg-amber-600 text-slate-900">
              {loading ? "Creating..." : "Create Proposal"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
