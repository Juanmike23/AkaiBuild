import { computed } from "vue";

export function useBuildRow(props) {
  const title = computed({
    get: () => props.row[13],
    set: (v) => (props.row[13] = v),
  });

  const desc = computed({
    get: () => props.row[14],
    set: (v) => (props.row[14] = v),
  });

  const equip = (col) => {
    props.openPicker(props.localIndex, col);
  };

  const action = () => {
    props.onAction(props.realIndex);
  };

  return {
    title,
    desc,
    equip,
    action,
  };
}
