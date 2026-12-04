import type { NextPage } from "next";

interface Props {
  time: string;
  where: "server" | "browser";
}

// getInitialProps (the oldest data method): runs on the server for a direct load, in the browser on navigation.
const Clock: NextPage<Props> = ({ time, where }) => (
  <>
    <h1>Clock (getInitialProps)</h1>
    <p>
      {time}, fetched on the {where}
    </p>
  </>
);

Clock.getInitialProps = async ({ req }) => ({
  time: new Date().toISOString(),
  where: req ? "server" : "browser",
});

export default Clock;
