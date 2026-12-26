import { FunctionComponent, PropsWithChildren } from "react";
import { Metadata } from "next";

export function generateMetadata(): Metadata {
  return {
    title: "Listen",
  };
}

const ListenerLayout: FunctionComponent<PropsWithChildren> = ({ children }) => {
  return <>{children}</>;
};

export default ListenerLayout;
