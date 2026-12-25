import { createFileRoute } from "@tanstack/react-router";
import { YearArchive } from "@/components/year-archive";

export const Route = createFileRoute("/")({ component: YearArchive });
