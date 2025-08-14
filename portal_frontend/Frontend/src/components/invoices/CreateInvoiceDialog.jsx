
import React, { useState, useEffect } from "react";
import { Invoice } from "@/api/entities";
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";

export default function CreateInvoiceDialog({ projects, onClose, onInvoiceCreated }) {
  const [formData, setFormData] = useState({
    project_id: "",
    invoice_number: "", // Changed to empty string for dynamic generation
    client_name: "",
    client_email: "",
    project_description: "", // Added project_description field
    amount: "",
    due_date: "",
    stage_description: "",
    stage: "manual",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    generateInvoiceNumber();
  }, []);

  const generateInvoiceNumber = async () => {
    try {
      // Get existing invoices to find the next number
      const existingInvoices = await Invoice.list("-created_date", 100); // Fetch recent invoices
      const invoiceNumbers = existingInvoices
        .map(inv => {
          const match = inv.invoice_number.match(/INV-(\d+)/);
          return match ? parseInt(match[1]) : 0;
        })
        .filter(num => num > 0);
      
      const nextNumber = invoiceNumbers.length > 0 ? Math.max(...invoiceNumbers) + 1 : 1;
      const paddedNumber = nextNumber.toString().padStart(4, '0'); // Pad to 4 digits
      
      setFormData(prev => ({
        ...prev,
        invoice_number: `INV-${paddedNumber}`
      }));
    } catch (error) {
      console.error("Error generating invoice number:", error);
      // Fallback to timestamp-based number if fetching fails
      const fallbackNumber = (Date.now() % 10000).toString().padStart(4, '0'); // Last 4 digits of timestamp
      setFormData(prev => ({
        ...prev,
        invoice_number: `INV-${fallbackNumber}`
      }));
    }
  };

  useEffect(() => {
    if (formData.project_id) {
      const selectedProject = projects.find(p => p.id === formData.project_id);
      if (selectedProject) {
        setFormData(prev => ({
          ...prev,
          client_name: selectedProject.client_name,
          client_email: selectedProject.client_email || "",
          project_description: selectedProject.description || "", // Populate project_description
        }));
      }
    }
  }, [formData.project_id, projects]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await Invoice.create({
        ...formData,
        amount: parseFloat(formData.amount) || 0,
        percentage: 0,
        // project_description is part of formData, if Invoice.create expects it, it will be sent.
        // Otherwise, it just remains in formData state for potential future use.
      });

      onInvoiceCreated();
      onClose();
    } catch (error) {
      console.error("Error creating invoice:", error);
    }
    setLoading(false);
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Manual Invoice</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="project">Project</Label>
            <Select value={formData.project_id} onValueChange={(value) => setFormData({ ...formData, project_id: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select a project" />
              </SelectTrigger>
              <SelectContent>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="invoice_number">Invoice Number</Label>
              <Input
                id="invoice_number"
                value={formData.invoice_number}
                onChange={(e) => setFormData({ ...formData, invoice_number: e.target.value })}
                required
              />
            </div>
             <div>
              <Label htmlFor="amount">Amount ($)</Label>
              <Input
                id="amount"
                type="number"
                min="0"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                placeholder="0.00"
                required
              />
            </div>
          </div>
          
           <div>
            <Label htmlFor="due_date">Due Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className="w-full justify-start text-left font-normal"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {formData.due_date ? format(new Date(formData.due_date), "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={formData.due_date ? new Date(formData.due_date) : undefined}
                  onSelect={(date) => setFormData({ ...formData, due_date: date ? date.toISOString().split('T')[0] : "" })}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div>
            <Label htmlFor="description">Description / Items</Label>
            <Textarea
              id="description"
              value={formData.stage_description}
              onChange={(e) => setFormData({ ...formData, stage_description: e.target.value })}
              placeholder="e.g., Additional consulting hours, software license, etc."
              rows={3}
              required
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="bg-slate-900 hover:bg-slate-800">
              {loading ? "Creating..." : "Create Invoice"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
