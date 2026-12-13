import type { NextPageWithLayout } from "./_app";
import { getDashboardLayout } from "~/components/Dashboard";
import CardReviewView from "~/views/ttm/review";

const CardReviewPage: NextPageWithLayout = () => <CardReviewView />;

CardReviewPage.getLayout = (page) => getDashboardLayout(page);

export default CardReviewPage;
