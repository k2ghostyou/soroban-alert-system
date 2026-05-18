import axios from "axios";
import { dispatch } from "../../src/webhook/dispatcher";
import { RuleMatch } from "../../src/rules/types";

jest.mock("axios");

const match: RuleMatch = {
  rule: "large_transfer",
  tx_hash: "abc",
  payload: { amount: "2000000000" },
};

beforeEach(() => jest.clearAllMocks());

it("does nothing when WEBHOOK_URL is empty", async () => {
  delete process.env.WEBHOOK_URL;
  await dispatch(match);
  expect(axios.post).not.toHaveBeenCalled();
});

it("posts discord payload when WEBHOOK_URL is set", async () => {
  process.env.WEBHOOK_URL = "https://discord.com/api/webhooks/test";
  process.env.WEBHOOK_TYPE = "discord";
  (axios.post as jest.Mock).mockResolvedValue({});

  await dispatch(match);

  expect(axios.post).toHaveBeenCalledWith(
    process.env.WEBHOOK_URL,
    expect.objectContaining({ content: expect.stringContaining("large_transfer") })
  );
});

it("posts slack payload when WEBHOOK_TYPE is slack", async () => {
  process.env.WEBHOOK_URL = "https://hooks.slack.com/test";
  process.env.WEBHOOK_TYPE = "slack";
  (axios.post as jest.Mock).mockResolvedValue({});

  await dispatch(match);

  expect(axios.post).toHaveBeenCalledWith(
    process.env.WEBHOOK_URL,
    expect.objectContaining({ text: expect.stringContaining("large_transfer") })
  );
});
