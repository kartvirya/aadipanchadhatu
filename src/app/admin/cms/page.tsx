"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Image as ImageIcon,
  Tag,
  FileText,
  Settings,
  ChevronRight,
  MapPin,
  Award,
} from "lucide-react";

const cmsModules = [
  {
    id: "banners",
    title: "Banners",
    description: "Manage hero banners and carousel images",
    icon: ImageIcon,
    href: "/admin/cms/banners",
    count: "Active banners",
  },
  {
    id: "promotions",
    title: "Promotions",
    description: "Manage promotional banners and offers",
    icon: Tag,
    href: "/admin/cms/promotions",
    count: "Active promotions",
  },
  {
    id: "content-blocks",
    title: "Content Blocks",
    description: "Manage reusable content sections",
    icon: FileText,
    href: "/admin/cms/content-blocks",
    count: "Content blocks",
  },
  {
    id: "settings",
    title: "Site Settings",
    description: "Global site configuration and settings",
    icon: Settings,
    href: "/admin/cms/settings",
    count: "Settings",
  },
  {
    id: "warehouse",
    title: "Warehouse location",
    description: "GPS or manual coordinates, Contact map & checkout distance",
    icon: MapPin,
    href: "/admin/cms/warehouse",
    count: "Map pin",
  },
  {
    id: "about-page",
    title: "About page",
    description: "Visual editor for About content and images",
    icon: FileText,
    href: "/admin/cms/about",
    count: "about_page block",
  },
  {
    id: "cert-achievement-page",
    title: "Certifications & Achievements",
    description: "Visual editor for certificates photos and achievement stories",
    icon: Award,
    href: "/admin/cms/certifications-achievements",
    count: "certifications_achievements_page block",
  },
];

export default function CMSPage() {
  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Content Management</h1>
          <p className="text-muted-foreground">
            Manage your website content, banners, promotions and settings
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
        {cmsModules.map((module) => {
          const Icon = module.icon;
          return (
            <Card key={module.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="flex items-center space-x-2">
                  <Icon className="h-6 w-6 text-primary" />
                  <CardTitle className="text-lg">{module.title}</CardTitle>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    {module.description}
                  </p>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      {module.count}
                    </span>
                    <Button asChild size="sm">
                      <Link href={module.href}>
                        Manage
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Stats Section */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Quick Overview</h2>
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Banners</CardTitle>
              <ImageIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">-</div>
              <p className="text-xs text-muted-foreground">
                Currently displayed
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Promotions</CardTitle>
              <Tag className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">-</div>
              <p className="text-xs text-muted-foreground">
                Active offers
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Content Blocks</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">-</div>
              <p className="text-xs text-muted-foreground">
                Reusable content
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Last Updated</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">-</div>
              <p className="text-xs text-muted-foreground">
                Content modified
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}