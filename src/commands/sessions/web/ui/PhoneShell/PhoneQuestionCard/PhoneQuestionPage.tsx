import type { usePhoneQuestion } from "./usePhoneQuestion";
import { PhoneCardHead } from "../PhoneCardHead";
import { PhoneQuestionFields } from "./PhoneQuestionFields";
import { PhoneQuestionHead } from "./PhoneQuestionHead";

export function PhoneQuestionPage({
	model: { head, questions, state, pick, pickOther, page, setPage, question },
}: {
	model: ReturnType<typeof usePhoneQuestion>;
}) {
	if (!question) return <PhoneCardHead {...head} />;
	return (
		<>
			<PhoneCardHead {...head}>
				<PhoneQuestionHead
					header={question.header}
					multiSelect={question.multiSelect}
					page={page}
					total={questions.length}
					onBack={page > 0 ? () => setPage(page - 1) : undefined}
				/>
			</PhoneCardHead>
			<PhoneQuestionFields
				key={page}
				index={page}
				question={question}
				choice={state.choices[page]}
				onPick={(label) => pick(page, label)}
				onPickOther={() => pickOther(page)}
				onOtherText={(text) => state.setOtherText(page, text)}
			/>
		</>
	);
}
