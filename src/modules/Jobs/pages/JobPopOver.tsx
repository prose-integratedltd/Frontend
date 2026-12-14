import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Plus } from "lucide-react";
import { JOB_TYPES } from "./job-types";



export default function JobPopOver() {
  const navigate = useNavigate();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button size="sm" className="h-9 gap-1.5">
          <Plus className="h-4 w-4" />
          New Job
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-96" align="end">
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold">Create Job</h4>

            <p className="text-sm text-muted-foreground">
              Choose the type of job you want to create.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {JOB_TYPES.map((type) => {
              const Icon = type.icon;

              return (
                <Button
                  key={type.value}
                  variant="outline"
                  className="justify-start h-auto py-4"
                  onClick={() => navigate(`/jobs/new/${type.value}`)}
                >
                  <Icon className="mr-2 h-4 w-4" />

                  {type.label}
                </Button>
              );
            })}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
