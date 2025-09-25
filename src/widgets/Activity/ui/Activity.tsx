import { getActivityElementId } from "../lib/activity.element";
import { Table } from "shared";

export interface ActivityProps {
  id: string;
}

export const Activity = (props: ActivityProps) => {
  console.log("Activity props:", props);
  return (
    <div
      id={getActivityElementId()}
      className="px-10 pt-20 pb-10 absolute left-0 top-0  w-full h-full bg-background-400 flex justify-center items-center text-3xl text-white font-bold opacity-0 pointer-events-none transition-opacity duration-500"
    >
      <Table
        url="https://dummyjson.com/users"
        columnDefs={[
          {
            headerName: "Name",
            valueGetter: (p) => {
              return p.data.firstName + " " + p.data.lastName;
            },
          },
          { field: "email", flex: 2 },
          { field: "age", flex: 1 },
          {
            headerName: "Address",
            flex: 3,
            // eslint-disable-next-line
            valueGetter: (p: any) => {
              return (
                p.data.address.address +
                ", " +
                p.data.address.postalCode +
                " " +
                p.data.address.city +
                ", " +
                p.data.address.country
              );
            },
          },
          { field: "gender", flex: 2 },
        ]}
      />
    </div>
  );
};
