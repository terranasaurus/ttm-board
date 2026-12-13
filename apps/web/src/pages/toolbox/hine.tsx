import type { NextPageWithLayout } from "../_app";
import { getDashboardLayout } from "~/components/Dashboard";
import HineView from "~/views/ttm/toolbox/hine";

const HinePage: NextPageWithLayout = () => <HineView />;

HinePage.getLayout = (page) => getDashboardLayout(page);

export default HinePage;
