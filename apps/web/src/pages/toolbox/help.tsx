import type { NextPageWithLayout } from "../_app";
import { getDashboardLayout } from "~/components/Dashboard";
import HelpView from "~/views/ttm/toolbox/help";

const HelpPage: NextPageWithLayout = () => <HelpView />;

HelpPage.getLayout = (page) => getDashboardLayout(page);

export default HelpPage;
