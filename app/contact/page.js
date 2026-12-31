"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || message.trim().length < 10) {
      toast.error("Please fill in your name, email, and a short message.");
      return;
    }
    toast.success(
      "Thank you! Our BechaKena.com support team has received your inquiry."
    );
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
          Contact BechaKena.com Support
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Questions about seller verification, order tracking, or refunds? Reach
          out to our Dhaka support desk.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-5">
        <div className="space-y-4 md:col-span-2">
          <Card>
            <CardContent className="space-y-4 p-6 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 text-primary" />
                <div>
                  <p className="font-semibold">Email Support</p>
                  <p className="text-muted-foreground">support@bechakena.com</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 text-primary" />
                <div>
                  <p className="font-semibold">Helpline</p>
                  <p className="text-muted-foreground">+880 1700-000000</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 text-primary" />
                <div>
                  <p className="font-semibold">Office</p>
                  <p className="text-muted-foreground">
                    Road 11, Banani, Dhaka 1213, Bangladesh
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle>Send Us a Message</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="contact-name">Your Name</Label>
                <Input
                  id="contact-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nadia Rahman"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="contact-email">Email Address</Label>
                <Input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="contact-msg">Message</Label>
                <Textarea
                  id="contact-msg"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe how our team can help..."
                  required
                />
              </div>
              <Button type="submit">
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Send Inquiry</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
