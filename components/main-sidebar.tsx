"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import IAMUser from "./settings/iam-user";
import { S3Bucket } from "@/lib/aws";
import { Button } from "./ui/button";

type Props = { buckets: S3Bucket[] } & React.ComponentProps<typeof Sidebar>;

export function MainSidebar({ buckets, ...props }: Props) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <div>S3 Previwer</div>
      </SidebarHeader>
      <SidebarContent>
        <div className="space-y-1">
          {buckets.map((bucket) => (
            <Button key={bucket.name}>
              <div className="font-medium">{bucket.name}</div>
              {bucket.creationDate && (
                <div className="text-xs text-gray-500 mt-1">
                  Created: {bucket.creationDate.toLocaleDateString()}
                </div>
              )}
            </Button>
          ))}
        </div>
      </SidebarContent>
      <SidebarFooter>
        <IAMUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
