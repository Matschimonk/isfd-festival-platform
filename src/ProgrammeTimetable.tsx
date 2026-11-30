import type { Festival, Locale } from "./content";
import { SocialProgramme } from "./Experience";
import { SharedProgramme } from "./MyFestival";
export { SaveEvent, useSavedEvents } from "./planner-saved";

export function ProgrammeTimetable({ data, locale }: { data: Festival; locale: Locale }) {
  return <><SharedProgramme data={data} locale={locale} /><SocialProgramme data={data} locale={locale} /></>;
}
