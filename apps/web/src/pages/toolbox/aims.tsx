import type { NextPageWithLayout } from "../_app";
import { getDashboardLayout } from "~/components/Dashboard";
import AimsView from "~/views/ttm/toolbox/aims";

const AimsPage: NextPageWithLayout = () => <AimsView />;

AimsPage.getLayout = (page) => getDashboardLayout(page);

export default AimsPage;
