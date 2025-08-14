
import React, { useState } from "react";
import { SendEmail } from "@/api/integrations";
import { UserInvitation } from "@/api/entities";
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
import { Mail, Send } from "lucide-react";

export default function InviteUserDialog({ onClose, onUserInvited }) {
  const [formData, setFormData] = useState({
    email: "",
    full_name: "",
    role: "staff",
    phone: "",
    specialization: "",
    hourly_rate: "",
    personal_message: ""
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // First, create the invitation record in the database
      await UserInvitation.create({
        email: formData.email,
        full_name: formData.full_name,
        role: formData.role,
        phone: formData.phone || null,
        specialization: formData.specialization || null,
        hourly_rate: formData.hourly_rate ? parseFloat(formData.hourly_rate) : null
      });
      
      const appUrl = window.location.origin;
      
      const emailBody = `Hi ${formData.full_name || formData.email},

You've been invited to join the ${formData.role} team on Nex-a Portal.

${formData.personal_message ? `Personal message:
${formData.personal_message}

` : ''}To get started, simply click the link below and sign in with your email address (${formData.email}):

${appUrl}

Important: You must use this exact email address (${formData.email}) to sign in, as it has been pre-authorized for access.

Best regards,
Nex-a Portal Team`;

      await SendEmail({
        to: formData.email,
        subject: `You're invited to join Nex-a Portal`,
        body: emailBody
      });

      onUserInvited();
    } catch (error) {
      console.error("Error sending invitation:", error);
      alert("Error sending invitation. A user with this email may already exist or be invited. Please check and try again.");
    }
    setLoading(false);
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Invite New Team Member
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="full_name">Full Name</Label>
              <Input
                id="full_name"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                placeholder="John Doe"
                required
              />
            </div>
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="john@company.com"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="role">Role</Label>
              <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="staff">Staff</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="Phone number"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="specialization">Specialization</Label>
              <Input
                id="specialization"
                value={formData.specialization}
                onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                placeholder="e.g. Backend Development"
              />
            </div>
            <div>
              <Label htmlFor="hourly_rate">Hourly Rate ($)</Label>
              <Input
                id="hourly_rate"
                type="number"
                min="0"
                step="0.01"
                value={formData.hourly_rate}
                onChange={(e) => setFormData({ ...formData, hourly_rate: e.target.value })}
                placeholder="0.00"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="personal_message">Personal Message (Optional)</Label>
            <Textarea
              id="personal_message"
              value={formData.personal_message}
              onChange={(e) => setFormData({ ...formData, personal_message: e.target.value })}
              placeholder="Add a personal welcome message..."
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading} 
              className="bg-[#72FD67] hover:bg-green-400 text-[#1E1E1D] font-semibold"
            >
              <Send className="w-4 h-4 mr-2" />
              {loading ? "Sending..." : "Send Invitation"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
